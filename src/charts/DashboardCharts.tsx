import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ComputedAnalytics } from '../types/cafe';
import { formatINR, formatNumberIN } from '../utils/format';

interface DashboardChartsProps {
  analytics: ComputedAnalytics;
  selectedProduct?: string | null;
  selectedCategory?: string | null;
  onSelectProduct?: (itemName: string) => void;
  onSelectCategory?: (category: string) => void;
}

const CHART_GRID_STROKE = '#EAE3D8';
const AXIS_TICK_STYLE = { fill: '#6B5F55', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' };

interface CustomTooltipPayload {
  name?: string;
  value?: number;
  payload?: Record<string, unknown>;
}

const CurrencyTooltip: React.FC<{
  active?: boolean;
  payload?: CustomTooltipPayload[];
  label?: string;
  extraKey?: string;
  extraLabel?: string;
}> = ({ active, payload, label, extraKey, extraLabel }) => {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  const val = Number(entry.value ?? 0);
  const extraVal = extraKey && entry.payload ? entry.payload[extraKey] : undefined;

  return (
    <div className="bg-[#1A1512] text-[#F7F4EE] px-3.5 py-2.5 rounded-lg border border-[#342A23] shadow-lg text-xs">
      <p className="font-medium text-[#D4C8BA] mb-1">{label}</p>
      <p className="font-mono-tabular text-sm font-semibold text-[#E09F5A]">
        {formatINR(val)}
      </p>
      {extraVal !== undefined && (
        <p className="font-mono-tabular text-[#C4B5A5] mt-0.5">
          {extraLabel}: {formatNumberIN(Number(extraVal))}
        </p>
      )}
    </div>
  );
};

const CountTooltip: React.FC<{
  active?: boolean;
  payload?: CustomTooltipPayload[];
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  return (
    <div className="bg-[#1A1512] text-[#F7F4EE] px-3.5 py-2.5 rounded-lg border border-[#342A23] shadow-lg text-xs">
      <p className="font-medium text-[#D4C8BA] mb-1">{label}</p>
      <p className="font-mono-tabular text-sm font-semibold text-[#6EE7B7]">
        {formatNumberIN(Number(entry.value ?? 0))} orders
      </p>
    </div>
  );
};

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  analytics,
  selectedProduct = null,
  selectedCategory = null,
  onSelectProduct,
  onSelectCategory,
}) => {
  return (
    <div className="space-y-6">
      {/* Row 1: Revenue Trend & Orders Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section data-cursor="chart" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#1A1512]">01. Revenue Trend Over Time</h3>
            <p className="text-xs text-[#6B5F55] mt-0.5">Daily gross revenue across selected period</p>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.dailySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B45309" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#B45309" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
                <XAxis dataKey="shortDate" tick={AXIS_TICK_STYLE} tickLine={false} axisLine={false} minTickGap={18} />
                <YAxis
                  tick={AXIS_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  width={48}
                />
                <Tooltip content={<CurrencyTooltip extraKey="orders" extraLabel="Orders" />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#B45309"
                  strokeWidth={2.2}
                  fill="url(#revGrad)"
                  animationDuration={500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section data-cursor="chart" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#1A1512]">02. Orders Trend by Date</h3>
            <p className="text-xs text-[#6B5F55] mt-0.5">Unique customer tickets fulfilled per day</p>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.dailySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
                <XAxis dataKey="shortDate" tick={AXIS_TICK_STYLE} tickLine={false} axisLine={false} minTickGap={18} />
                <YAxis tick={AXIS_TICK_STYLE} tickLine={false} axisLine={false} width={38} />
                <Tooltip content={<CountTooltip />} />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="#15803D"
                  strokeWidth={2.2}
                  dot={{ r: 2.5, fill: '#15803D' }}
                  activeDot={{ r: 5 }}
                  animationDuration={500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2: Hourly Sales */}
      <section data-cursor="chart" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#1A1512]">03. Hourly Sales Distribution</h3>
            <p className="text-xs text-[#6B5F55] mt-0.5">
              Peak hour highlighted: <span className="font-mono-tabular font-semibold text-[#B45309]">{analytics.peakHour.label}</span> ({formatINR(analytics.peakHour.revenue)})
            </p>
          </div>
          <span className="text-xs text-[#6B5F55] font-mono-tabular">09:00 – 21:00 Operating Window</span>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.hourlySeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
              <XAxis dataKey="label" tick={AXIS_TICK_STYLE} tickLine={false} axisLine={false} />
              <YAxis
                tick={AXIS_TICK_STYLE}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                width={48}
              />
              <Tooltip content={<CurrencyTooltip extraKey="orders" extraLabel="Orders" />} />
              <Bar dataKey="revenue" radius={[5, 5, 0, 0]} animationDuration={500}>
                {analytics.hourlySeries.map((entry) => (
                  <Cell
                    key={`hour-${entry.hour}`}
                    fill={entry.isPeak ? '#B45309' : '#3C2E26'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Row 3: Interactive Product Revenue & Category Performance (Click to Cross-Filter) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section data-cursor="chart" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1512]">04. Product Revenue Ranking</h3>
              <p className="text-xs text-[#6B5F55] mt-0.5">
                Click any product bar to cross-filter KPIs &amp; 3D Data Room
              </p>
            </div>
            {selectedProduct && onSelectProduct && (
              <button
                type="button"
                onClick={() => onSelectProduct(selectedProduct)}
                className="text-xs font-medium text-[#B45309] hover:underline whitespace-nowrap"
              >
                Clear ({selectedProduct})
              </button>
            )}
          </div>
          <div className="h-[270px] w-full cursor-pointer">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.productSeries}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} horizontal={false} />
                <XAxis
                  type="number"
                  tick={AXIS_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="item"
                  tick={{ fill: '#1A1512', fontSize: 12, fontWeight: 500 }}
                  tickLine={false}
                  axisLine={false}
                  width={122}
                />
                <Tooltip content={<CurrencyTooltip extraKey="quantity" extraLabel="Units Sold" />} />
                <Bar
                  dataKey="revenue"
                  radius={[0, 5, 5, 0]}
                  animationDuration={500}
                  onClick={(barData) => {
                    const payload = (barData as unknown as { payload?: { item?: string } })?.payload;
                    if (payload?.item && onSelectProduct) {
                      onSelectProduct(String(payload.item));
                    }
                  }}
                >
                  {analytics.productSeries.map((entry, idx) => {
                    const isFocused = selectedProduct === entry.item;
                    const isDimmed = Boolean(selectedProduct && !isFocused);
                    return (
                      <Cell
                        key={entry.item}
                        fill={
                          isFocused
                            ? '#D48C46'
                            : idx === 0
                              ? '#B45309'
                              : idx === 1
                                ? '#C7772F'
                                : '#4A3B31'
                        }
                        fillOpacity={isDimmed ? 0.35 : 1}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section data-cursor="chart" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1512]">05. Category Performance</h3>
              <p className="text-xs text-[#6B5F55] mt-0.5">
                Click any category bar to isolate Coffee, Tea, Food, Snacks, or Dessert
              </p>
            </div>
            {selectedCategory && onSelectCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory(selectedCategory)}
                className="text-xs font-medium text-[#15803D] hover:underline whitespace-nowrap"
              >
                Clear ({selectedCategory})
              </button>
            )}
          </div>
          <div className="h-[270px] w-full cursor-pointer">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.categorySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
                <XAxis dataKey="category" tick={{ fill: '#1A1512', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={AXIS_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  width={48}
                />
                <Tooltip content={<CurrencyTooltip extraKey="quantity" extraLabel="Items Sold" />} />
                <Bar
                  dataKey="revenue"
                  radius={[5, 5, 0, 0]}
                  animationDuration={500}
                  onClick={(barData) => {
                    const payload = (barData as unknown as { payload?: { category?: string } })?.payload;
                    if (payload?.category && onSelectCategory) {
                      onSelectCategory(String(payload.category));
                    }
                  }}
                >
                  {analytics.categorySeries.map((entry, idx) => {
                    const isFocused = selectedCategory === entry.category;
                    const isDimmed = Boolean(selectedCategory && !isFocused);
                    return (
                      <Cell
                        key={entry.category}
                        fill={isFocused ? '#B45309' : idx === 0 ? '#B45309' : idx === 1 ? '#15803D' : '#5E4B3E'}
                        fillOpacity={isDimmed ? 0.35 : 1}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 4: Weekend vs Weekday & Daily Order Volume */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section data-cursor="chart" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#1A1512]">06. Weekend vs Weekday Comparison</h3>
            <p className="text-xs text-[#6B5F55] mt-0.5">
              Weekend share: <span className="font-mono-tabular font-semibold text-[#1A1512]">{analytics.weekendSharePct.toFixed(1)}%</span> of period revenue
            </p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.dayTypeSeries} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
                <XAxis dataKey="type" tick={{ fill: '#1A1512', fontSize: 12, fontWeight: 500 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={AXIS_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  width={52}
                />
                <Tooltip content={<CurrencyTooltip extraKey="orders" extraLabel="Orders" />} />
                <Bar dataKey="revenue" radius={[6, 6, 0, 0]} barSize={64} animationDuration={500}>
                  <Cell fill="#3C2E26" />
                  <Cell fill="#B45309" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section data-cursor="chart" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-[#1A1512]">07. Daily Order Volume</h3>
            <p className="text-xs text-[#6B5F55] mt-0.5">Daily order count distribution across calendar dates</p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.dailySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
                <XAxis dataKey="shortDate" tick={AXIS_TICK_STYLE} tickLine={false} axisLine={false} minTickGap={18} />
                <YAxis tick={AXIS_TICK_STYLE} tickLine={false} axisLine={false} width={38} />
                <Tooltip content={<CountTooltip />} />
                <Bar dataKey="orders" fill="#15803D" radius={[4, 4, 0, 0]} animationDuration={500} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
