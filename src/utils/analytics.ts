import {
  BusinessRecommendation,
  ComputedAnalytics,
  DataInsight,
  DateRangePreset,
  SalesRecord,
} from '../types/cafe';
import { formatHour, formatINR, formatNumberIN, formatShortDate } from './format';

export function getDateBounds(records: SalesRecord[]): { minDate: string; maxDate: string } {
  if (records.length === 0) {
    return { minDate: '2026-10-01', maxDate: '2026-10-30' };
  }
  let minDate = records[0].Date;
  let maxDate = records[0].Date;
  for (const r of records) {
    if (r.Date < minDate) minDate = r.Date;
    if (r.Date > maxDate) maxDate = r.Date;
  }
  return { minDate, maxDate };
}

export function filterSalesRecords(
  records: SalesRecord[],
  preset: DateRangePreset,
  customStart?: string,
  customEnd?: string,
): SalesRecord[] {
  if (records.length === 0) return [];
  if (preset === '30d') return records;

  const { minDate, maxDate } = getDateBounds(records);

  if (preset === 'today') {
    const systemToday = new Date().toISOString().slice(0, 10);
    const hasSystemToday = records.some((r) => r.Date === systemToday);
    const targetDate = hasSystemToday ? systemToday : maxDate;
    return records.filter((r) => r.Date === targetDate);
  }

  if (preset === '7d') {
    const endObj = new Date(`${maxDate}T00:00:00`);
    const startObj = new Date(endObj);
    startObj.setDate(startObj.getDate() - 6);
    const startStr = startObj.toISOString().slice(0, 10);
    return records.filter((r) => r.Date >= startStr && r.Date <= maxDate);
  }

  // Custom range
  const start = customStart && customStart >= minDate ? customStart : minDate;
  const end = customEnd && customEnd <= maxDate ? customEnd : maxDate;
  const [lo, hi] = start <= end ? [start, end] : [end, start];
  return records.filter((r) => r.Date >= lo && r.Date <= hi);
}

export function computeAnalytics(records: SalesRecord[]): ComputedAnalytics {
  if (records.length === 0) {
    return {
      totalRevenue: 0,
      totalOrders: 0,
      itemsSold: 0,
      averageOrderValue: 0,
      peakHour: { hour: 19, label: '19:00', revenue: 0, orders: 0 },
      topProduct: { item: '—', category: '—', revenue: 0, quantity: 0, sharePct: 0 },
      strongestCategory: { category: '—', revenue: 0, quantity: 0, sharePct: 0 },
      highestSalesDay: { date: '—', dayName: '—', revenue: 0, orders: 0 },
      weekendSharePct: 0,
      weekdayRevenue: 0,
      weekendRevenue: 0,
      dailySeries: [],
      hourlySeries: [],
      productSeries: [],
      categorySeries: [],
      dayTypeSeries: [],
      recordCount: 0,
      dayCount: 0,
    };
  }

  let totalRevenue = 0;
  let itemsSold = 0;
  const orderIds = new Set<number>();

  const byDate = new Map<
    string,
    { date: string; dayName: string; revenue: number; orders: Set<number>; items: number }
  >();
  const byHour = new Map<
    number,
    { hour: number; revenue: number; orders: Set<number>; items: number }
  >();
  const byProduct = new Map<
    string,
    { item: string; category: string; revenue: number; quantity: number }
  >();
  const byCategory = new Map<
    string,
    { category: string; revenue: number; quantity: number }
  >();
  const byDayType = new Map<
    string,
    { type: string; revenue: number; orders: Set<number> }
  >();

  for (const row of records) {
    const rev = Number(row['Revenue (₹)']) || 0;
    const qty = Number(row.Quantity) || 0;
    const orderId = Number(row['Order ID']);

    totalRevenue += rev;
    itemsSold += qty;
    orderIds.add(orderId);

    // Date aggregation
    let dEntry = byDate.get(row.Date);
    if (!dEntry) {
      dEntry = {
        date: row.Date,
        dayName: row.Day,
        revenue: 0,
        orders: new Set<number>(),
        items: 0,
      };
      byDate.set(row.Date, dEntry);
    }
    dEntry.revenue += rev;
    dEntry.items += qty;
    dEntry.orders.add(orderId);

    // Hour aggregation
    let hEntry = byHour.get(row.Hour);
    if (!hEntry) {
      hEntry = { hour: row.Hour, revenue: 0, orders: new Set<number>(), items: 0 };
      byHour.set(row.Hour, hEntry);
    }
    hEntry.revenue += rev;
    hEntry.items += qty;
    hEntry.orders.add(orderId);

    // Product aggregation
    let pEntry = byProduct.get(row.Item);
    if (!pEntry) {
      pEntry = { item: row.Item, category: row.Category, revenue: 0, quantity: 0 };
      byProduct.set(row.Item, pEntry);
    }
    pEntry.revenue += rev;
    pEntry.quantity += qty;

    // Category aggregation
    let cEntry = byCategory.get(row.Category);
    if (!cEntry) {
      cEntry = { category: row.Category, revenue: 0, quantity: 0 };
      byCategory.set(row.Category, cEntry);
    }
    cEntry.revenue += rev;
    cEntry.quantity += qty;

    // Day Type aggregation
    const dayTypeKey = row['Day Type'] === 'Weekend' ? 'Weekend' : 'Weekday';
    let dtEntry = byDayType.get(dayTypeKey);
    if (!dtEntry) {
      dtEntry = { type: dayTypeKey, revenue: 0, orders: new Set<number>() };
      byDayType.set(dayTypeKey, dtEntry);
    }
    dtEntry.revenue += rev;
    dtEntry.orders.add(orderId);
  }

  const totalOrders = orderIds.size;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const dailySeries = Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({
      date: d.date,
      shortDate: formatShortDate(d.date),
      revenue: d.revenue,
      orders: d.orders.size,
      items: d.items,
      avgOrderValue: d.orders.size > 0 ? d.revenue / d.orders.size : 0,
    }));

  const rawHighestDay = Array.from(byDate.values()).sort((a, b) => b.revenue - a.revenue)[0];
  const highestSalesDay = rawHighestDay
    ? {
        date: rawHighestDay.date,
        dayName: rawHighestDay.dayName,
        revenue: rawHighestDay.revenue,
        orders: rawHighestDay.orders.size,
      }
    : { date: '—', dayName: '—', revenue: 0, orders: 0 };

  const hourlyRaw = Array.from(byHour.values()).sort((a, b) => a.hour - b.hour);
  const peakRaw = hourlyRaw.slice().sort((a, b) => b.revenue - a.revenue)[0];
  const peakHourNum = peakRaw ? peakRaw.hour : 19;

  const hourlySeries = hourlyRaw.map((h) => ({
    hour: h.hour,
    label: formatHour(h.hour),
    revenue: h.revenue,
    orders: h.orders.size,
    items: h.items,
    isPeak: h.hour === peakHourNum,
  }));

  const peakHour = {
    hour: peakHourNum,
    label: formatHour(peakHourNum),
    revenue: peakRaw ? peakRaw.revenue : 0,
    orders: peakRaw ? peakRaw.orders.size : 0,
  };

  const productSeries = Array.from(byProduct.values())
    .sort((a, b) => b.revenue - a.revenue)
    .map((p) => ({
      ...p,
      sharePct: totalRevenue > 0 ? (p.revenue / totalRevenue) * 100 : 0,
    }));

  const topProduct = productSeries[0] ?? {
    item: '—',
    category: '—',
    revenue: 0,
    quantity: 0,
    sharePct: 0,
  };

  const categorySeries = Array.from(byCategory.values())
    .sort((a, b) => b.revenue - a.revenue)
    .map((c) => ({
      ...c,
      sharePct: totalRevenue > 0 ? (c.revenue / totalRevenue) * 100 : 0,
    }));

  const strongestCategory = categorySeries[0] ?? {
    category: '—',
    revenue: 0,
    quantity: 0,
    sharePct: 0,
  };

  const weekdayEntry = byDayType.get('Weekday');
  const weekendEntry = byDayType.get('Weekend');
  const weekdayRevenue = weekdayEntry?.revenue ?? 0;
  const weekendRevenue = weekendEntry?.revenue ?? 0;
  const weekendSharePct = totalRevenue > 0 ? (weekendRevenue / totalRevenue) * 100 : 0;

  const dayTypeSeries = [
    {
      type: 'Weekday',
      revenue: weekdayRevenue,
      orders: weekdayEntry?.orders.size ?? 0,
      sharePct: totalRevenue > 0 ? (weekdayRevenue / totalRevenue) * 100 : 0,
    },
    {
      type: 'Weekend',
      revenue: weekendRevenue,
      orders: weekendEntry?.orders.size ?? 0,
      sharePct: weekendSharePct,
    },
  ];

  return {
    totalRevenue,
    totalOrders,
    itemsSold,
    averageOrderValue,
    peakHour,
    topProduct,
    strongestCategory,
    highestSalesDay,
    weekendSharePct,
    weekdayRevenue,
    weekendRevenue,
    dailySeries,
    hourlySeries,
    productSeries,
    categorySeries,
    dayTypeSeries,
    recordCount: records.length,
    dayCount: dailySeries.length,
  };
}

export function generateInsights(metrics: ComputedAnalytics): DataInsight[] {
  if (metrics.recordCount === 0) return [];

  const insights: DataInsight[] = [
    {
      id: 'top-product',
      metricLabel: 'Top Revenue Product',
      headline: `${metrics.topProduct.item} is the strongest revenue contributor.`,
      evidence: `Generated ${formatINR(metrics.topProduct.revenue)} (${metrics.topProduct.sharePct.toFixed(1)}% of total revenue) from ${formatNumberIN(metrics.topProduct.quantity)} units sold.`,
      source: 'calculated',
    },
    {
      id: 'peak-hour',
      metricLabel: 'Peak Demand Window',
      headline: `${metrics.peakHour.label} is the busiest sales hour.`,
      evidence: `Recorded ${formatINR(metrics.peakHour.revenue)} across ${formatNumberIN(metrics.peakHour.orders)} orders during this single hour window.`,
      source: 'calculated',
    },
    {
      id: 'weekend-share',
      metricLabel: 'Weekend vs Weekday Split',
      headline:
        metrics.weekendRevenue > 0
          ? `Weekend sales contribute ${metrics.weekendSharePct.toFixed(1)}% of total revenue.`
          : `This selected window covers weekday demand totaling ${formatINR(metrics.weekdayRevenue)}.`,
      evidence:
        metrics.weekendRevenue > 0
          ? `Weekends generated ${formatINR(metrics.weekendRevenue)} compared to ${formatINR(metrics.weekdayRevenue)} on weekdays.`
          : `No weekend dates fall inside the currently filtered range.`,
      source: 'calculated',
    },
    {
      id: 'aov',
      metricLabel: 'Order Basket Value',
      headline: `Average order value stands at ${formatINR(metrics.averageOrderValue, 2)}.`,
      evidence: `Across ${formatNumberIN(metrics.totalOrders)} orders and ${formatNumberIN(metrics.itemsSold)} items sold (${(metrics.itemsSold / Math.max(1, metrics.totalOrders)).toFixed(2)} items per order).`,
      source: 'calculated',
    },
    {
      id: 'strongest-category',
      metricLabel: 'Category Dominance',
      headline: `${metrics.strongestCategory.category} leads all menu categories.`,
      evidence: `Accounts for ${formatINR(metrics.strongestCategory.revenue)} (${metrics.strongestCategory.sharePct.toFixed(1)}% share) across ${formatNumberIN(metrics.strongestCategory.quantity)} items.`,
      source: 'calculated',
    },
    {
      id: 'highest-day',
      metricLabel: 'Single-Day Peak',
      headline: `${formatShortDate(metrics.highestSalesDay.date)} (${metrics.highestSalesDay.dayName}) achieved the highest daily revenue.`,
      evidence: `Reached ${formatINR(metrics.highestSalesDay.revenue)} across ${formatNumberIN(metrics.highestSalesDay.orders)} orders.`,
      source: 'calculated',
    },
  ];

  return insights;
}

export function generateRecommendations(metrics: ComputedAnalytics): BusinessRecommendation[] {
  if (metrics.recordCount === 0) return [];

  const afternoonDip = metrics.hourlySeries.find((h) => h.hour === 15 || h.hour === 16);
  const lowestProduct = metrics.productSeries[metrics.productSeries.length - 1];

  const recommendations: BusinessRecommendation[] = [
    {
      id: 'evening-staffing',
      title: 'Align Barista Staffing to Evening Rush',
      calculatedTrigger: `Calculated metric: ${metrics.peakHour.label} leads all hours with ${formatINR(metrics.peakHour.revenue)} across ${formatNumberIN(metrics.peakHour.orders)} orders.`,
      recommendedAction: `Schedule an additional barista and pre-batch cold coffee bases 30 minutes before ${metrics.peakHour.label} to shorten queue wait times.`,
      expectedImpact: 'Faster service throughput during peak campus evening demand.',
      priority: 'High',
    },
    {
      id: 'promote-hero-beverages',
      title: `Spotlight ${metrics.topProduct.item} & ${metrics.strongestCategory.category}`,
      calculatedTrigger: `Calculated metric: ${metrics.topProduct.item} drives ${metrics.topProduct.sharePct.toFixed(1)}% of revenue; ${metrics.strongestCategory.category} contributes ${metrics.strongestCategory.sharePct.toFixed(1)}%.`,
      recommendedAction: `Place ${metrics.topProduct.item} in the top-of-counter visual slot and pair it with ${lowestProduct ? lowestProduct.item : 'snack sides'} to lift basket size above ${formatINR(metrics.averageOrderValue, 0)}.`,
      expectedImpact: 'Increases high-margin beverage attachment and average order value.',
      priority: 'High',
    },
    {
      id: 'weekend-bundles',
      title: 'Introduce Weekend Group Combos',
      calculatedTrigger:
        metrics.weekendRevenue > 0
          ? `Calculated metric: Weekends generate ${metrics.weekendSharePct.toFixed(1)}% (${formatINR(metrics.weekendRevenue)}) of revenue from fewer calendar days.`
          : `Calculated metric: Peak single-day revenue reached ${formatINR(metrics.highestSalesDay.revenue)} on ${metrics.highestSalesDay.dayName}.`,
      recommendedAction:
        'Launch Saturday–Sunday two-beverage plus snack bundles aimed at student groups visiting Bidholi Cafe.',
      expectedImpact: 'Sustains weekend momentum and boosts multi-item order ratios.',
      priority: 'Medium',
    },
    {
      id: 'mid-afternoon-activation',
      title: 'Activate Mid-Afternoon Study Hour Offers',
      calculatedTrigger: afternoonDip
        ? `Calculated metric: ${formatHour(afternoonDip.hour)} dips to ${formatINR(afternoonDip.revenue)} compared to ${formatINR(metrics.peakHour.revenue)} at peak.`
        : `Calculated metric: Current basket averages ${(metrics.itemsSold / Math.max(1, metrics.totalOrders)).toFixed(2)} items per order.`,
      recommendedAction:
        'Offer a 15:00–16:30 Tea & Sandwich pairing discount to smooth kitchen utilization between lunch and evening peaks.',
      expectedImpact: 'Balances hourly revenue distribution across the day.',
      priority: 'Medium',
    },
  ];

  return recommendations;
}
