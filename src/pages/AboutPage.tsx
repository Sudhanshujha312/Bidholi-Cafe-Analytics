import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Coffee, Compass, Database, Lightbulb } from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getSalesSummary } from '../services/api';
import { SalesSummary } from '../types/cafe';
import { formatHour, formatINR, formatNumberIN } from '../utils/format';
import { ParallaxSection } from '../components/ParallaxSection';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { usePageMeta } from '../hooks/usePageMeta';

const ScrollScene = lazy(() =>
  import('../three/ScrollScene').then((m) => ({ default: m.ScrollScene })),
);

export const AboutPage: React.FC = () => {
  usePageMeta(
    'The Story Wall — Bidholi Cafe',
    'Explore how Bidholi Cafe transforms daily café orders into data, analytics, insights, and business decisions.',
  );

  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [storyStage, setStoryStage] = useState(1);

  useEffect(() => {
    let active = true;
    getSalesSummary().then((res) => {
      if (active) setSummary(res.data);
    });
    return () => {
      active = false;
    };
  }, []);

  const hourlyData = useMemo(() => {
    if (!summary) return [];
    const maxRev = Math.max(1, ...summary.salesByHour.map((h) => h.revenue));
    return summary.salesByHour.map((h) => ({
      label: formatHour(h.hour),
      revenue: h.revenue,
      isPeak: h.revenue === maxRev,
    }));
  }, [summary]);

  const chapters = [
    {
      id: 'concept',
      stage: 0,
      kicker: 'Chapter 01 · Our Concept',
      title: 'Our Concept',
      body: 'Bidholi Cafe is more than an ordering platform. It is a data-driven café management experience that transforms sales information into actionable insights. Every espresso poured and every sandwich served generates structured telemetry.',
      icon: Compass,
    },
    {
      id: 'orders-to-data',
      stage: 1,
      kicker: 'Chapter 02 · Signal Capture',
      title: 'From Orders to Data',
      body: `Across 30 operating days, ${formatNumberIN(summary?.kpis.orders ?? 984)} customer orders and ${formatNumberIN(summary?.kpis.itemsSold ?? 1869)} individual items are logged with exact timestamps, categories, and ticket totals.`,
      icon: Coffee,
    },
    {
      id: 'data-to-insight',
      stage: 3,
      kicker: 'Chapter 03 · Pattern Discovery',
      title: 'From Data to Insight',
      body: `Visualizing hourly demand reveals a clear evening surge at 19:00, while product ranking identifies ${summary?.topItems[0]?.item ?? 'Cold Coffee'} as the strongest revenue contributor at ${formatINR(summary?.topItems[0]?.revenue ?? 53850)}.`,
      icon: BarChart3,
    },
    {
      id: 'insight-to-decision',
      stage: 4,
      kicker: 'Chapter 04 · Strategic Action',
      title: 'From Insight to Decision',
      body: 'Owners act directly on calculated evidence—adjusting evening barista staffing ahead of peak rush, spotlighting high-margin beverages, and designing weekend group bundles.',
      icon: Lightbulb,
    },
  ];

  return (
    <div className="min-h-screen bg-[#120E0C] text-[#F7F4EE]">
      {/* Dark Story Wall Header */}
      <section className="pt-28 pb-16 px-4 sm:px-8 border-b border-[#2C231D]">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <ParallaxSection speed="slow" className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E09F5A]">
              Room 07 · The Story Wall
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl font-semibold text-[#F7F4EE] text-balance leading-tight">
              The Cafe Dashboard: Making Sense of Sales Data
            </h1>
            <p className="mt-5 text-lg text-[#C8BCAE] leading-relaxed">
              Every order creates data. Data creates insight. Insight creates better decisions.
            </p>
          </ParallaxSection>

          <ParallaxSection speed="medium" className="lg:col-span-5">
            <div className="bg-[#1A1512] border border-[#342A23] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#A89A8B]">
                <span>Live Dataset Snapshot</span>
                <Database className="w-4 h-4 text-[#E09F5A]" aria-hidden="true" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#A89A8B]">30-Day Revenue</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#E09F5A] mt-1">
                    <AnimatedNumber
                      value={summary?.kpis.revenue ?? 214240}
                      formatter={(v) => formatINR(Math.round(v))}
                    />
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#A89A8B]">Orders Logged</p>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#F7F4EE] mt-1">
                    <AnimatedNumber
                      value={summary?.kpis.orders ?? 984}
                      formatter={(v) => formatNumberIN(Math.round(v))}
                    />
                  </p>
                </div>
              </div>
            </div>
          </ParallaxSection>
        </div>
      </section>

      {/* Interactive Story Chapters + Synchronized 3D Scene */}
      <section className="py-20 px-4 sm:px-8 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            {chapters.map((ch) => {
              const Icon = ch.icon;
              const active = storyStage === ch.stage;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setStoryStage(ch.stage)}
                  className={`w-full text-left rounded-2xl p-6 border transition-colors ${
                    active
                      ? 'bg-[#1D1714] border-[#D48C46]'
                      : 'bg-[#16110E] border-[#2C231D] hover:border-[#4A3B31]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-tabular text-[#E09F5A]">{ch.kicker}</span>
                    <Icon className="w-4 h-4 text-[#E09F5A]" aria-hidden="true" />
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-[#F7F4EE]">
                    {ch.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#C8BCAE] leading-relaxed">{ch.body}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-6">
            <div className="h-[340px] rounded-2xl overflow-hidden border border-[#2F251F] bg-[#14100E]">
              <Suspense fallback={null}>
                <ScrollScene activeStage={storyStage} />
              </Suspense>
            </div>

            <div className="bg-[#1A1512] border border-[#342A23] rounded-2xl p-5">
              <p className="text-xs font-mono-tabular text-[#E09F5A] mb-3">
                Integrated Telemetry · Hourly Revenue Signal (09:00 – 21:00)
              </p>
              <div className="h-[170px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#A89A8B', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis hide />
                    <Tooltip
                      formatter={(val) => [formatINR(Number(val ?? 0)), 'Revenue']}
                      contentStyle={{
                        backgroundColor: '#120E0C',
                        border: '1px solid #342A23',
                        borderRadius: '8px',
                        color: '#F7F4EE',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                      {hourlyData.map((entry) => (
                        <Cell
                          key={entry.label}
                          fill={entry.isPeak ? '#E09F5A' : '#4E3F35'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Light Transition Footer Strip */}
      <section className="bg-[#F7F4EE] text-[#1A1512] py-14 px-4 sm:px-8 border-t border-[#E4DDD2]">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-semibold">
              Experience the full ecosystem live.
            </h2>
            <p className="text-sm text-[#5E544C] mt-1">
              Explore The Sales Data Room or place an order at the Menu Counter.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#B45309] text-white text-sm font-semibold hover:bg-[#9A4507] transition-colors"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D8CFC2] bg-white text-[#1A1512] text-sm font-semibold hover:bg-[#EFEAE0] transition-colors"
            >
              <span>Browse Menu</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
