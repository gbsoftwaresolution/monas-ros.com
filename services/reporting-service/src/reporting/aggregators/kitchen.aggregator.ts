import type { SalesChannel } from '../../generated/prisma/index.js';

export type SourceKitchenTicket = {
  channel: SalesChannel;
  prepTimeSeconds: number;
  isLate: boolean;
};

export type KitchenKpiSummaryRow = {
  channel: SalesChannel;
  avgPrepTimeSeconds: number;
  ticketsCount: number;
  lateTicketsCount: number;
};

export function aggregateKitchenKpis(input: { tickets: SourceKitchenTicket[] }): KitchenKpiSummaryRow[] {
  const byChannel = new Map<SalesChannel, { channel: SalesChannel; totalPrep: number; ticketsCount: number; late: number }>();

  for (const ticket of input.tickets) {
    const current = byChannel.get(ticket.channel) ?? {
      channel: ticket.channel,
      totalPrep: 0,
      ticketsCount: 0,
      late: 0,
    };

    current.totalPrep += ticket.prepTimeSeconds;
    current.ticketsCount += 1;
    if (ticket.isLate) current.late += 1;

    byChannel.set(ticket.channel, current);
  }

  const out: KitchenKpiSummaryRow[] = [];
  for (const row of byChannel.values()) {
    out.push({
      channel: row.channel,
      ticketsCount: row.ticketsCount,
      lateTicketsCount: row.late,
      avgPrepTimeSeconds: row.ticketsCount ? Math.round(row.totalPrep / row.ticketsCount) : 0,
    });
  }

  return out;
}
