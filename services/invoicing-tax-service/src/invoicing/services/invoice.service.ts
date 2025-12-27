import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash } from 'crypto';

import { createLogger } from '@monas-ros/observability';

import type { RequestWithContext } from '../../common/request-context.js';
import { DatabaseService } from '../../database/database.service.js';
import {
  Prisma,
  type Invoice,
  type InvoiceLine,
  type InvoiceTaxLine,
} from '../../generated/prisma/index.js';
import { getEnvConfig } from '../../config/env.js';

import { calculateTaxes } from '../../tax/tax-engine.js';
import type { TaxRegime } from '../../tax/tax.types.js';

import { InvoicesRepository } from '../repositories/invoices.repository.js';

import { requireActorScope } from './auth-scope.util.js';
import { minorToDecimalString } from './money.util.js';
import { OrderServiceClient } from '../clients/order-service.client.js';
import { AuditServiceClient } from '../clients/audit-service.client.js';

function optionalIdempotencyKey(req: RequestWithContext): string | undefined {
  const keyHeader = req.headers?.['idempotency-key'];
  const key = typeof keyHeader === 'string' ? keyHeader.trim() : undefined;
  return key || undefined;
}

function issueIdempotencyId(input: {
  tenantId: string;
  outletId: string;
  route: string;
  key: string;
}): string {
  const hash = createHash('sha256')
    .update(`${input.tenantId}|${input.outletId}|${input.route}|${input.key}`)
    .digest('hex');
  return `invoice_issue_${hash}`;
}

export type InvoiceBundle = {
  invoice: Invoice;
  lines: InvoiceLine[];
  taxLines: InvoiceTaxLine[];
};

function buildTaxRegimeFromEnv(): { regime: TaxRegime; minorUnit: 2 } {
  const env = getEnvConfig();

  if (env.taxRegime === 'VAT') {
    return {
      minorUnit: 2,
      regime: {
        country: env.defaultCountry,
        mode: 'VAT',
        vat: {
          ratePercent: env.vatRatePercent,
          priceIncludesTax: env.vatPriceIncludesTax,
        },
      },
    };
  }

  return {
    minorUnit: 2,
    regime: {
      country: env.defaultCountry,
      mode: 'GST',
      gst: {
        ratePercent: env.gstRatePercent,
        placeOfSupply: env.gstPlaceOfSupply,
      },
    },
  };
}

@Injectable()
export class InvoiceService {
  private readonly logger = createLogger({
    service: process.env.SERVICE_NAME ?? 'invoicing-tax-service',
  });

  constructor(
    private readonly db: DatabaseService,
    private readonly invoices: InvoicesRepository,
    private readonly orders: OrderServiceClient,
    private readonly audit: AuditServiceClient,
  ) {}

  async issueFromOrder(input: {
    dto: { orderId: string };
    req: RequestWithContext;
  }): Promise<InvoiceBundle> {
    const scope = requireActorScope(input.req);
    const env = getEnvConfig();

    const route = 'POST /invoices/issue';
    const idempotencyKey = optionalIdempotencyKey(input.req);
    const idempotencyId = idempotencyKey
      ? issueIdempotencyId({
          tenantId: scope.tenantId,
          outletId: scope.outletId,
          route,
          key: idempotencyKey,
        })
      : undefined;

    if (idempotencyId) {
      const existingKey = await this.db.invoiceIssueIdempotencyKey.findFirst({
        where: { id: idempotencyId, tenantId: scope.tenantId, outletId: scope.outletId, route },
      });

      if (existingKey) {
        if (existingKey.orderId !== input.dto.orderId) {
          throw new ConflictException('Idempotency-Key reuse with different orderId');
        }
        return await this.getById({ id: existingKey.invoiceId, req: input.req });
      }
    }

    // Idempotency: if invoice already exists for this order, return it.
    const existing = await this.invoices.findByOrderId({
      orderId: input.dto.orderId,
      tenantId: scope.tenantId,
      outletId: scope.outletId,
    });
    if (existing) {
      const bundle = await this.getById({ id: existing.id, req: input.req });
      return bundle;
    }

    const orderBundle = await this.orders.getOrderBundle(input.req, { orderId: input.dto.orderId });
    if (orderBundle.order.status !== 'PAID')
      throw new BadRequestException('Only PAID orders can be invoiced');

    const { regime, minorUnit } = buildTaxRegimeFromEnv();

    const taxInputLines = orderBundle.lines.map((l) => ({
      lineId: l.id,
      qty: String(l.qty),
      unitPrice: String(l.unitPriceSnapshot),
    }));

    const taxResult = calculateTaxes({
      currency: orderBundle.order.currency || env.defaultCurrency,
      minorUnit,
      regime,
      lines: taxInputLines,
      logger: this.logger,
    });

    const invoiceDate = new Date();
    const fiscalYear = invoiceDate.getUTCFullYear();

    const subtotal = minorToDecimalString({ minor: taxResult.subtotalMinor, minorUnit });
    const taxTotal = minorToDecimalString({ minor: taxResult.taxTotalMinor, minorUnit });
    const grandTotal = minorToDecimalString({ minor: taxResult.grandTotalMinor, minorUnit });

    const fiscalSnapshot = {
      order: orderBundle,
      tax: {
        input: {
          currency: taxResult.currency,
          minorUnit: taxResult.minorUnit,
          regime,
          lines: taxInputLines,
        },
        output: taxResult,
      },
    };

    this.logger.info('invoice.issue.start', {
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      orderId: input.dto.orderId,
    });

    let created: Invoice;
    try {
      created = await this.db.$transaction(async (tx) => {
        if (idempotencyId) {
          const existingKey = await tx.invoiceIssueIdempotencyKey.findFirst({
            where: { id: idempotencyId, tenantId: scope.tenantId, outletId: scope.outletId, route },
          });

          if (existingKey) {
            if (existingKey.orderId !== input.dto.orderId) {
              throw new ConflictException('Idempotency-Key reuse with different orderId');
            }
            const existingInvoice = await tx.invoice.findFirst({
              where: {
                id: existingKey.invoiceId,
                tenantId: scope.tenantId,
                outletId: scope.outletId,
              },
            });
            if (existingInvoice) return existingInvoice;
          }
        }

        // Re-check in-tx for idempotency.
        const found = await tx.invoice.findFirst({
          where: { tenantId: scope.tenantId, outletId: scope.outletId, orderId: input.dto.orderId },
          orderBy: { createdAt: 'desc' },
        });
        if (found) return found;

        const series = await tx.invoiceNumberSeries.upsert({
          where: {
            tenantId_outletId_country_fiscalYear_prefix: {
              tenantId: scope.tenantId,
              outletId: scope.outletId,
              country: env.defaultCountry,
              fiscalYear,
              prefix: env.invoicePrefix,
            },
          },
          create: {
            tenantId: scope.tenantId,
            outletId: scope.outletId,
            country: env.defaultCountry,
            fiscalYear,
            prefix: env.invoicePrefix,
            nextNumber: 1,
          },
          update: {},
        });

        // Allocate invoice number atomically within the same transaction.
        // If this transaction fails, the increment rolls back (no numbering gaps).
        const updatedSeries = await tx.invoiceNumberSeries.update({
          where: { id: series.id },
          data: { nextNumber: { increment: 1 } },
        });

        const sequence = updatedSeries.nextNumber - 1;
        const invoiceNumber = `${series.prefix}${sequence}`;

        const invoice = await tx.invoice.create({
          data: {
            tenantId: scope.tenantId,
            outletId: scope.outletId,
            orderId: input.dto.orderId,
            invoiceNumber,
            invoiceDate,
            country: env.defaultCountry,
            currency: taxResult.currency || env.defaultCurrency,
            subtotal,
            taxTotal,
            grandTotal,
            status: 'ISSUED',
            fiscalSnapshot: fiscalSnapshot as never,
            lines: {
              create: orderBundle.lines.map((l) => ({
                itemNameSnapshot: l.itemNameSnapshot,
                qty: String(l.qty),
                unitPriceSnapshot: String(l.unitPriceSnapshot),
                // Invoice line total is net (subtotal basis) for compliance readability.
                lineTotal: minorToDecimalString({
                  minor: taxResult.lines.find((x) => x.lineId === l.id)?.netMinor ?? '0',
                  minorUnit,
                }),
              })),
            },
            taxLines: {
              create: taxResult.invoiceTaxLines.map((t) => ({
                taxType: t.taxType,
                taxRate: String(t.rateBasisPoints / 100),
                taxableAmount: minorToDecimalString({ minor: t.taxableMinor, minorUnit }),
                taxAmount: minorToDecimalString({ minor: t.taxMinor, minorUnit }),
              })),
            },
          },
        });

        if (idempotencyId && idempotencyKey) {
          await tx.invoiceIssueIdempotencyKey.create({
            data: {
              id: idempotencyId,
              tenantId: scope.tenantId,
              outletId: scope.outletId,
              route,
              key: idempotencyKey,
              orderId: input.dto.orderId,
              invoiceId: invoice.id,
            },
          });
        }

        return invoice;
      });
    } catch (err) {
      // Concurrent idempotent issue attempt: if invoice already exists, return it.
      // The failed transaction rolls back the sequence increment, preventing gaps.
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        if (idempotencyId) {
          const existingKey = await this.db.invoiceIssueIdempotencyKey.findFirst({
            where: { id: idempotencyId, tenantId: scope.tenantId, outletId: scope.outletId, route },
          });
          if (existingKey) {
            if (existingKey.orderId !== input.dto.orderId) {
              throw new ConflictException('Idempotency-Key reuse with different orderId');
            }
            return await this.getById({ id: existingKey.invoiceId, req: input.req });
          }
        }

        const concurrent = await this.db.invoice.findFirst({
          where: { tenantId: scope.tenantId, outletId: scope.outletId, orderId: input.dto.orderId },
          orderBy: { createdAt: 'desc' },
        });
        if (concurrent) {
          return await this.getById({ id: concurrent.id, req: input.req });
        }
      }
      throw err;
    }

    const bundle = await this.getById({ id: created.id, req: input.req });

    await this.audit.emit({
      tenantId: scope.tenantId,
      actorUserId: scope.userId,
      action: 'invoice.issued',
      resourceId: created.id,
      payload: {
        outletId: scope.outletId,
        orderId: input.dto.orderId,
        invoiceNumber: created.invoiceNumber,
      },
    });

    return bundle;
  }

  async void(input: {
    id: string;
    dto: { reason: string };
    req: RequestWithContext;
  }): Promise<InvoiceBundle> {
    const scope = requireActorScope(input.req);
    const env = getEnvConfig();

    if (!env.allowInvoiceVoid) throw new ForbiddenException('Invoice voiding is disabled');

    this.logger.info('invoice.void.start', {
      tenantId: scope.tenantId,
      outletId: scope.outletId,
      invoiceId: input.id,
    });

    try {
      await this.invoices.voidById({
        id: input.id,
        tenantId: scope.tenantId,
        outletId: scope.outletId,
      });
    } catch {
      throw new ConflictException('Invoice not found or not voidable');
    }

    const bundle = await this.getById({ id: input.id, req: input.req });

    await this.audit.emit({
      tenantId: scope.tenantId,
      actorUserId: scope.userId,
      action: 'invoice.voided',
      resourceId: input.id,
      payload: { outletId: scope.outletId, reason: input.dto.reason },
    });

    return bundle;
  }

  async getById(input: { id: string; req: RequestWithContext }): Promise<InvoiceBundle> {
    const scope = requireActorScope(input.req);

    const invoice = await this.db.invoice.findFirst({
      where: { id: input.id, tenantId: scope.tenantId, outletId: scope.outletId },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');

    const [lines, taxLines] = await Promise.all([
      this.db.invoiceLine.findMany({ where: { invoiceId: invoice.id }, orderBy: { id: 'asc' } }),
      this.db.invoiceTaxLine.findMany({ where: { invoiceId: invoice.id }, orderBy: { id: 'asc' } }),
    ]);

    return { invoice, lines, taxLines };
  }

  async list(input: {
    query: { from?: string; to?: string };
    req: RequestWithContext;
  }): Promise<{ items: Invoice[] }> {
    const scope = requireActorScope(input.req);

    const where: {
      tenantId: string;
      outletId: string;
      invoiceDate?: { gte?: Date; lte?: Date };
    } = { tenantId: scope.tenantId, outletId: scope.outletId };

    if (input.query.from || input.query.to) {
      const from = input.query.from ? new Date(input.query.from) : undefined;
      const to = input.query.to ? new Date(input.query.to) : undefined;

      if (from && Number.isNaN(from.getTime())) throw new BadRequestException('Invalid from date');
      if (to && Number.isNaN(to.getTime())) throw new BadRequestException('Invalid to date');

      where.invoiceDate = {
        ...(from ? { gte: from } : {}),
        ...(to ? { lte: to } : {}),
      };
    }

    const items = await this.db.invoice.findMany({ where, orderBy: { invoiceDate: 'desc' } });
    return { items };
  }
}
