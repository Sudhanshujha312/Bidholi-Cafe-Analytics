import React from 'react';
import {
  Award,
  Clock,
  Coffee,
  IndianRupee,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { ComputedAnalytics, KpiId } from '../types/cafe';
import { formatINR, formatNumberIN } from '../utils/format';
import { AnimatedNumber } from './AnimatedNumber';
import { InteractiveKPI } from './InteractiveKPI';

interface KpiGridProps {
  analytics: ComputedAnalytics;
  periodLabel: string;
  selectedProduct?: string | null;
  onSelectProduct?: (itemName: string) => void;
  hoveredKpi?: KpiId | null;
  onHoverKpi?: (kpiId: KpiId | null) => void;
}

export const KpiGrid: React.FC<KpiGridProps> = ({
  analytics,
  periodLabel,
  selectedProduct,
  onSelectProduct,
  hoveredKpi = null,
  onHoverKpi,
}) => {
  const dailyRevenues = analytics.dailySeries.map((d) => d.revenue);
  const dailyOrders = analytics.dailySeries.map((d) => d.orders);
  const dailyItems = analytics.dailySeries.map((d) => d.items);
  const dailyAovs = analytics.dailySeries.map((d) => d.avgOrderValue);
  const hourlyRevs = analytics.hourlySeries.map((h) => h.revenue);
  const productRevs = analytics.productSeries.map((p) => p.revenue);

  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
    >
      <InteractiveKPI
        label="Total Revenue"
        valueNode={
          <AnimatedNumber value={analytics.totalRevenue} formatter={(v) => formatINR(Math.round(v))} />
        }
        insight={`${periodLabel} · ${analytics.dayCount} active days`}
        icon={IndianRupee}
        sparkValues={dailyRevenues}
        isActive={hoveredKpi === 'revenue'}
        onHoverChange={(h) => onHoverKpi?.(h ? 'revenue' : null)}
      />

      <InteractiveKPI
        label="Total Orders"
        valueNode={
          <AnimatedNumber
            value={analytics.totalOrders}
            formatter={(v) => formatNumberIN(Math.round(v))}
          />
        }
        insight={`${formatNumberIN(analytics.recordCount)} sales line records`}
        icon={ShoppingBag}
        sparkValues={dailyOrders}
        isActive={hoveredKpi === 'orders'}
        onHoverChange={(h) => onHoverKpi?.(h ? 'orders' : null)}
      />

      <InteractiveKPI
        label="Items Sold"
        valueNode={
          <AnimatedNumber
            value={analytics.itemsSold}
            formatter={(v) => formatNumberIN(Math.round(v))}
          />
        }
        insight={`${(analytics.itemsSold / Math.max(1, analytics.totalOrders)).toFixed(2)} items per order`}
        icon={Coffee}
        sparkValues={dailyItems}
        isActive={hoveredKpi === 'items'}
        onHoverChange={(h) => onHoverKpi?.(h ? 'items' : null)}
      />

      <InteractiveKPI
        label="Average Order Value"
        valueNode={
          <AnimatedNumber value={analytics.averageOrderValue} formatter={(v) => formatINR(v, 2)} />
        }
        insight="Mean revenue per ticket"
        icon={TrendingUp}
        sparkValues={dailyAovs}
        isActive={hoveredKpi === 'aov'}
        onHoverChange={(h) => onHoverKpi?.(h ? 'aov' : null)}
      />

      <InteractiveKPI
        label="Peak Sales Hour"
        valueNode={<span>{analytics.peakHour.label}</span>}
        insight={`${formatINR(analytics.peakHour.revenue)} · ${formatNumberIN(analytics.peakHour.orders)} orders`}
        icon={Clock}
        sparkValues={hourlyRevs}
        isActive={hoveredKpi === 'peak-hour'}
        onHoverChange={(h) => onHoverKpi?.(h ? 'peak-hour' : null)}
      />

      <InteractiveKPI
        label="Top Revenue Item"
        valueNode={<span>{analytics.topProduct.item}</span>}
        insight={`${formatINR(analytics.topProduct.revenue)} (${analytics.topProduct.sharePct.toFixed(1)}% share)`}
        icon={Award}
        sparkValues={productRevs}
        isActive={hoveredKpi === 'top-item' || selectedProduct === analytics.topProduct.item}
        onHoverChange={(h) => onHoverKpi?.(h ? 'top-item' : null)}
        onClick={
          onSelectProduct && analytics.topProduct.item !== '—'
            ? () => onSelectProduct(analytics.topProduct.item)
            : undefined
        }
      />
    </section>
  );
};
