import type { SalesChannel } from '../../generated/prisma/index.js';

export type SourceOrderItem = {
  itemId: string;
  itemName: string;
  qty: number;
  grossSales: number;
};

export type SourceOrder = {
  channel: SalesChannel;
  currency: string;
  grossSales: number;
  netSales: number;
  discountsTotal: number;
  taxTotal: number;
  refundsTotal: number;
  items: SourceOrderItem[];
};

export type DailySalesSummaryRow = {
  channel: SalesChannel;
  currency: string;
  grossSales: number;
  netSales: number;
  discountsTotal: number;
  taxTotal: number;
  refundsTotal: number;
  ordersCount: number;
  averageOrderValue: number;
};

export type ItemSalesSummaryRow = {
  channel: SalesChannel;
  itemId: string;
  itemNameSnapshot: string;
  qtySold: number;
  grossSales: number;
};

export function aggregateOrders(input: { orders: SourceOrder[] }): {
  dailySales: DailySalesSummaryRow[];
  itemSales: ItemSalesSummaryRow[];
} {
  const dailyByKey = new Map<string, Omit<DailySalesSummaryRow, 'averageOrderValue'>>();
  const itemByKey = new Map<string, ItemSalesSummaryRow>();

  for (const order of input.orders) {
    const dailyKey = `${order.channel}|${order.currency}`;
    const currentDaily = dailyByKey.get(dailyKey) ?? {
      channel: order.channel,
      currency: order.currency,
      grossSales: 0,
      netSales: 0,
      discountsTotal: 0,
      taxTotal: 0,
      refundsTotal: 0,
      ordersCount: 0,
    };

    currentDaily.grossSales += order.grossSales;
    currentDaily.netSales += order.netSales;
    currentDaily.discountsTotal += order.discountsTotal;
    currentDaily.taxTotal += order.taxTotal;
    currentDaily.refundsTotal += order.refundsTotal;
    currentDaily.ordersCount += 1;

    dailyByKey.set(dailyKey, currentDaily);

    for (const item of order.items) {
      const itemKey = `${order.channel}|${item.itemId}`;
      const currentItem = itemByKey.get(itemKey) ?? {
        channel: order.channel,
        itemId: item.itemId,
        itemNameSnapshot: item.itemName,
        qtySold: 0,
        grossSales: 0,
      };

      currentItem.itemNameSnapshot = item.itemName;
      currentItem.qtySold += item.qty;
      currentItem.grossSales += item.grossSales;

      itemByKey.set(itemKey, currentItem);
    }
  }

  const dailySales: DailySalesSummaryRow[] = [];
  for (const daily of dailyByKey.values()) {
    const averageOrderValue = daily.ordersCount ? Math.round(daily.netSales / daily.ordersCount) : 0;
    dailySales.push({ ...daily, averageOrderValue });
  }

  return {
    dailySales,
    itemSales: Array.from(itemByKey.values()),
  };
}
