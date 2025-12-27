import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';
import type { Invoice } from '../../generated/prisma/index.js';

@Injectable()
export class InvoicesRepository {
  constructor(private readonly db: DatabaseService) {}

  async createIssued(input: {
    tenantId: string;
    outletId: string;
    orderId: string;
    invoiceNumber: string;
    invoiceDate: Date;
    country: string;
    currency: string;
    subtotal: number;
    taxTotal: number;
    grandTotal: number;
    fiscalSnapshot: unknown;
    lines: Array<{
      itemNameSnapshot: string;
      qty: number;
      unitPriceSnapshot: number;
      lineTotal: number;
    }>;
    taxLines: Array<{
      taxType: 'VAT' | 'GST';
      taxRate: number;
      taxableAmount: number;
      taxAmount: number;
    }>;
  }): Promise<Invoice> {
    return this.db.invoice.create({
      data: {
        tenantId: input.tenantId,
        outletId: input.outletId,
        orderId: input.orderId,
        invoiceNumber: input.invoiceNumber,
        invoiceDate: input.invoiceDate,
        country: input.country,
        currency: input.currency,
        subtotal: input.subtotal,
        taxTotal: input.taxTotal,
        grandTotal: input.grandTotal,
        status: 'ISSUED',
        fiscalSnapshot: input.fiscalSnapshot as never,
        lines: {
          create: input.lines.map((l) => ({
            itemNameSnapshot: l.itemNameSnapshot,
            qty: l.qty,
            unitPriceSnapshot: l.unitPriceSnapshot,
            lineTotal: l.lineTotal,
          })),
        },
        taxLines: {
          create: input.taxLines.map((t) => ({
            taxType: t.taxType,
            taxRate: t.taxRate,
            taxableAmount: t.taxableAmount,
            taxAmount: t.taxAmount,
          })),
        },
      },
    });
  }

  async findById(input: {
    id: string;
    tenantId: string;
    outletId: string;
  }): Promise<Invoice | null> {
    return this.db.invoice.findFirst({
      where: { id: input.id, tenantId: input.tenantId, outletId: input.outletId },
    });
  }

  async findByOrderId(input: {
    orderId: string;
    tenantId: string;
    outletId: string;
  }): Promise<Invoice | null> {
    return this.db.invoice.findFirst({
      where: { orderId: input.orderId, tenantId: input.tenantId, outletId: input.outletId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async voidById(input: { id: string; tenantId: string; outletId: string }): Promise<Invoice> {
    const updated = await this.db.invoice.updateMany({
      where: {
        id: input.id,
        tenantId: input.tenantId,
        outletId: input.outletId,
        status: 'ISSUED',
      },
      data: { status: 'VOIDED' },
    });

    if (updated.count !== 1) {
      throw new Error('Invoice not found or not voidable');
    }

    const found = await this.findById({
      id: input.id,
      tenantId: input.tenantId,
      outletId: input.outletId,
    });
    if (!found) throw new Error('Invoice not found');
    return found;
  }
}
