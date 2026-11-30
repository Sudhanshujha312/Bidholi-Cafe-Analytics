import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Calendar, Download, FilterX, RefreshCw, Search } from 'lucide-react';
import { getSalesData } from '../services/api';
import { DateRangePreset, KpiId, SalesRecord } from '../types/cafe';
import {
  computeAnalytics,
  filterSalesRecords,
  generateInsights,
  generateRecommendations,
  getDateBounds,
} from '../utils/analytics';
import { formatINR, formatNumberIN } from '../utils/format';
import { KpiGrid } from '../components/KpiGrid';
import { DashboardCharts } from '../charts/DashboardCharts';
import { InsightEngine } from '../components/InsightEngine';
import { usePageMeta } from '../hooks/usePageMeta';

const DataRoom = lazy(() =>
  import('../three/DataRoom').then((m) => ({ default: m.DataRoom })),
);
const ThreeDDataExploration = lazy(() =>
  import('../components/3DDataExploration').then((m) => ({ default: m.ThreeDDataExploration })),
);

export const DashboardPage: React.FC = () => {
  usePageMeta(
    'The Cafe Dashboard — Bidholi Cafe',
    'Making Sense of Sales Data: interactive 3D Sales Data Room, cross-filtered KPIs, charts, and business insights.',
  );

  const [records, setRecords] = useState<SalesRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<'live' | 'cached'>('live');
  const [preset, setPreset] = useState<DateRangePreset>('30d');
  const [customStart, setCustomStart] = useState('2026-10-01');
  const [customEnd, setCustomEnd] = useState('2026-10-30');
  const [ledgerSearch, setLedgerSearch] = useState('');

  // Cross-filtering state synced across KPIs, Recharts, 3DDataExploration, and 3D DataRoom
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [hoveredKpi, setHoveredKpi] = useState<KpiId | null>(null);

  const loadData = async () => {
    setLoading(true);
    const res = await getSalesData();
    setRecords(res.data);
    setDataSource(res.source);
    const bounds = getDateBounds(res.data);
    setCustomStart(bounds.minDate);
    setCustomEnd(bounds.maxDate);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const bounds = useMemo(() => getDateBounds(records), [records]);

  const dateFilteredRecords = useMemo(
    () => filterSalesRecords(records, preset, customStart, customEnd),
    [records, preset, customStart, customEnd],
  );

  // Full period analytics (for comparison bars in Product/Category charts & 3D Data Room)
  const baseAnalytics = useMemo(
    () => computeAnalytics(dateFilteredRecords),
    [dateFilteredRecords],
  );

  // Cross-filtered records for KPIs, time-series, hourly profile, and insights when a product/category is focused
  const focusedRecords = useMemo(() => {
    if (selectedProduct) {
      return dateFilteredRecords.filter((r) => r.Item === selectedProduct);
    }
    if (selectedCategory) {
      return dateFilteredRecords.filter((r) => r.Category === selectedCategory);
    }
    return dateFilteredRecords;
  }, [dateFilteredRecords, selectedProduct, selectedCategory]);

  const focusedAnalytics = useMemo(() => computeAnalytics(focusedRecords), [focusedRecords]);
  const insights = useMemo(() => generateInsights(focusedAnalytics), [focusedAnalytics]);
  const recommendations = useMemo(() => generateRecommendations(focusedAnalytics), [focusedAnalytics]);

  const handleToggleProduct = (itemName: string) => {
    setSelectedCategory(null);
    setSelectedProduct((prev) => (prev === itemName ? null : itemName));
  };

  const handleToggleCategory = (category: string) => {
    setSelectedProduct(null);
    setSelectedCategory((prev) => (prev === category ? null : category));
  };

  const clearCrossFilter = () => {
    setSelectedProduct(null);
    setSelectedCategory(null);
  };

  const periodLabel = useMemo(() => {
    const base =
      preset === 'today'
        ? 'Latest Day'
        : preset === '7d'
          ? 'Last 7 Days'
          : preset === '30d'
            ? '30-Day Window'
            : `${customStart} to ${customEnd}`;
    if (selectedProduct) return `${base} · ${selectedProduct}`;
    if (selectedCategory) return `${base} · ${selectedCategory}`;
    return base;
  }, [preset, customStart, customEnd, selectedProduct, selectedCategory]);

  const displayedLedgerRows = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    const list = q
      ? focusedRecords.filter(
          (r) =>
            r.Item.toLowerCase().includes(q) ||
            r.Category.toLowerCase().includes(q) ||
            String(r['Order ID']).includes(q) ||
            r.Date.includes(q),
        )
      : focusedRecords;
    return list.slice(0, 12);
  }, [focusedRecords, ledgerSearch]);

  const handleExportCsv = () => {
    if (focusedRecords.length === 0) return;
    const headers = [
      'Order ID',
      'Timestamp',
      'Date',
      'Day',
      'Day Type',
      'Hour',
      'Item',
      'Category',
      'Quantity',
      'Unit Price (INR)',
      'Revenue (INR)',
    ];
    const csvRows = [
      headers.join(','),
      ...focusedRecords.map((r) =>
        [
          r['Order ID'],
          `"${r.Timestamp}"`,
          r.Date,
          r.Day,
          r['Day Type'],
          r.Hour,
          `"${r.Item}"`,
          r.Category,
          r.Quantity,
          r['Unit Price (₹)'],
          r['Revenue (₹)'],
        ].join(','),
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bidholi-cafe-sales-${preset}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Merge time-series from focusedAnalytics with product/category comparison series from baseAnalytics
  const chartAnalytics = useMemo(
    () => ({
      ...focusedAnalytics,
      productSeries: baseAnalytics.productSeries,
      categorySeries: baseAnalytics.categorySeries,
    }),
    [focusedAnalytics, baseAnalytics.productSeries, baseAnalytics.categorySeries],
  );

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1A1512] pt-24 pb-20 px-4 sm:px-8">
      <div className="max-w-[1320px] mx-auto space-y-12">
        {/* Dashboard Header & Date Filter Bar */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E4DDD2]">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6B5F55]">
              <span>Room 05 · Sales Data Room</span>
              <span aria-hidden="true">·</span>
              <span>{dataSource === 'live' ? 'Live Dataset Connected' : 'Local Dataset Cache'}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#1A1512]">
              The Cafe Dashboard
            </h1>
            <p className="mt-2 text-base sm:text-lg text-[#5E544C]">
              Making Sense of Sales Data
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div
              role="group"
              aria-label="Date range filter"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAE3D8] rounded-lg"
            >
              {(
                [
                  { id: 'today', label: 'Today' },
                  { id: '7d', label: 'Last 7 Days' },
                  { id: '30d', label: 'Last 30 Days' },
                  { id: 'custom', label: 'Custom Range' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPreset(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    preset === tab.id
                      ? 'bg-white text-[#1A1512] shadow-sm'
                      : 'text-[#5E544C] hover:text-[#1A1512]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-magnetic="true"
                onClick={handleExportCsv}
                disabled={focusedRecords.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white border border-[#D8CFC2] text-xs font-semibold text-[#1A1512] hover:bg-[#EFEAE0] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download CSV</span>
              </button>
              <button
                type="button"
                onClick={loadData}
                aria-label="Refresh sales dataset"
                className="p-2.5 rounded-lg bg-white border border-[#D8CFC2] text-[#5E544C] hover:text-[#1A1512] hover:bg-[#EFEAE0] transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        {/* Interactive Focus Bar (Cross-Filtering across Products) */}
        {!loading && baseAnalytics.productSeries.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E4DDD2] rounded-xl px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5E544C] mr-1">
                Focus Product:
              </span>
              {baseAnalytics.productSeries.map((p) => {
                const active = selectedProduct === p.item;
                return (
                  <button
                    key={p.item}
                    type="button"
                    onClick={() => handleToggleProduct(p.item)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#B45309] text-white'
                        : 'bg-[#F7F4EE] text-[#1A1512] hover:bg-[#EAE3D8]'
                    }`}
                  >
                    {p.item}
                  </button>
                );
              })}
            </div>

            {(selectedProduct || selectedCategory) && (
              <button
                type="button"
                onClick={clearCrossFilter}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] hover:text-[#9A4507] whitespace-nowrap"
              >
                <FilterX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Focus ({selectedProduct ?? selectedCategory})</span>
              </button>
            )}
          </div>
        )}

        {/* Custom Range Picker */}
        {preset === 'custom' && (
          <div className="bg-white border border-[#E4DDD2] rounded-xl p-4 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#5E544C]">
              <Calendar className="w-4 h-4 text-[#9A5018]" aria-hidden="true" />
              Select Date Window:
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs text-[#5E544C] flex items-center gap-2">
                <span>From</span>
                <input
                  type="date"
                  value={customStart}
                  min={bounds.minDate}
                  max={bounds.maxDate}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md border border-[#D8CFC2] bg-[#F7F4EE] font-mono-tabular text-xs"
                />
              </label>
              <label className="text-xs text-[#5E544C] flex items-center gap-2">
                <span>To</span>
                <input
                  type="date"
                  value={customEnd}
                  min={bounds.minDate}
                  max={bounds.maxDate}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md border border-[#D8CFC2] bg-[#F7F4EE] font-mono-tabular text-xs"
                />
              </label>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-6" aria-busy="true">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-32 rounded-xl bg-[#EAE3D8] animate-pulse" />
              ))}
            </div>
            <div className="h-72 rounded-xl bg-[#EAE3D8] animate-pulse" />
          </div>
        ) : focusedRecords.length === 0 ? (
          <div className="bg-white border border-[#E4DDD2] rounded-xl p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#1A1512]">
              No sales records found in this selection
            </h2>
            <p className="mt-2 text-sm text-[#5E544C]">
              The project sales dataset covers {bounds.minDate} to {bounds.maxDate}. Reset the filter to inspect the full 30-day performance.
            </p>
            <button
              type="button"
              onClick={() => {
                setPreset('30d');
                clearCrossFilter();
              }}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#B45309] text-white text-sm font-semibold hover:bg-[#9A4507]"
            >
              Show Last 30 Days
            </button>
          </div>
        ) : (
          <>
            {/* 6 Depth-Responsive Animated KPI Cards */}
            <KpiGrid
              analytics={focusedAnalytics}
              periodLabel={periodLabel}
              selectedProduct={selectedProduct}
              onSelectProduct={handleToggleProduct}
              hoveredKpi={hoveredKpi}
              onHoverKpi={setHoveredKpi}
            />

            {/* 3DDataExploration: Floating Data Particles -> 3D Bar Charts on KPI Hover */}
            <Suspense
              fallback={
                <div className="h-[360px] rounded-xl bg-[#120E0C] flex items-center justify-center text-[#C8BCAE] text-sm">
                  Initializing 3D Data Exploration...
                </div>
              }
            >
              <ThreeDDataExploration
                analytics={focusedAnalytics}
                hoveredKpi={hoveredKpi}
                onHoverKpi={setHoveredKpi}
                onSelectProduct={handleToggleProduct}
              />
            </Suspense>

            {/* THE SALES DATA ROOM (3D Interactive BI Environment) */}
            <section aria-labelledby="data-room-heading" data-cursor="spatial">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                <div>
                  <p className="text-xs font-medium tracking-wider uppercase text-[#9A5018]">
                    Interactive 3D Business Intelligence
                  </p>
                  <h2 id="data-room-heading" className="text-2xl md:text-3xl font-semibold text-[#1A1512] mt-1">
                    The Sales Data Room
                  </h2>
                </div>
                <p className="text-sm text-[#5E544C]">
                  Click any 3D tower to highlight its metrics across all charts below.
                </p>
              </div>
              <Suspense
                fallback={
                  <div className="h-[460px] rounded-xl bg-[#120E0C] flex items-center justify-center text-[#C8BCAE] text-sm">
                    Initializing The Sales Data Room...
                  </div>
                }
              >
                <DataRoom
                  items={baseAnalytics.productSeries}
                  hourlySeries={focusedAnalytics.hourlySeries}
                  selectedProduct={selectedProduct}
                  selectedCategory={selectedCategory}
                  onSelectProduct={handleToggleProduct}
                />
              </Suspense>
            </section>

            {/* 7 Interactive Cross-Filtered Charts */}
            <section aria-label="Sales Analytics Charts">
              <div className="mb-6">
                <p className="text-xs font-medium tracking-wider uppercase text-[#9A5018]">
                  Interactive Telemetry
                </p>
                <h2 className="text-2xl md:text-3xl font-semibold text-[#1A1512] mt-1">
                  Sales Performance Breakdown
                </h2>
              </div>
              <DashboardCharts
                analytics={chartAnalytics}
                selectedProduct={selectedProduct}
                selectedCategory={selectedCategory}
                onSelectProduct={handleToggleProduct}
                onSelectCategory={handleToggleCategory}
              />
            </section>

            {/* Insight Engine & Business Decision Recommendations */}
            <InsightEngine insights={insights} recommendations={recommendations} />

            {/* Sales Records Ledger Explorer */}
            <section aria-labelledby="ledger-heading" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 id="ledger-heading" className="text-lg font-semibold text-[#1A1512]">
                    Sales Record Ledger Explorer
                  </h2>
                  <p className="text-xs text-[#6B5F55] mt-0.5">
                    Showing top {displayedLedgerRows.length} of {formatNumberIN(focusedRecords.length)} filtered line records
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#6B5F55] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="search"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="Filter item, category, order..."
                    aria-label="Filter sales records"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8CFC2] bg-[#F7F4EE] text-xs focus:border-[#B45309] focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E4DDD2] text-xs text-[#6B5F55] uppercase">
                      <th className="py-2.5 pr-4 font-medium">Order ID</th>
                      <th className="py-2.5 pr-4 font-medium">Timestamp</th>
                      <th className="py-2.5 pr-4 font-medium">Day Type</th>
                      <th className="py-2.5 pr-4 font-medium">Item</th>
                      <th className="py-2.5 pr-4 font-medium">Category</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Qty</th>
                      <th className="py-2.5 font-medium text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE0]">
                    {displayedLedgerRows.map((row, idx) => (
                      <tr key={`${row['Order ID']}-${row.Item}-${idx}`} className="hover:bg-[#FAF8F4]">
                        <td className="py-2.5 pr-4 font-mono-tabular font-medium">#{row['Order ID']}</td>
                        <td className="py-2.5 pr-4 font-mono-tabular text-xs text-[#5E544C]">{row.Timestamp}</td>
                        <td className="py-2.5 pr-4 text-xs text-[#5E544C]">{row['Day Type']}</td>
                        <td className="py-2.5 pr-4 font-medium text-[#1A1512]">{row.Item}</td>
                        <td className="py-2.5 pr-4 text-xs text-[#5E544C]">{row.Category}</td>
                        <td className="py-2.5 pr-4 font-mono-tabular text-right">{row.Quantity}</td>
                        <td className="py-2.5 font-mono-tabular text-right font-semibold text-[#B45309]">
                          {formatINR(row['Revenue (₹)'])}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
