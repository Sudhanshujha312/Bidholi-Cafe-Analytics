import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Clock,
  Coffee,
  Layers,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getSalesData } from '../services/api';
import { SalesRecord } from '../types/cafe';
import { computeAnalytics, generateInsights, generateRecommendations } from '../utils/analytics';
import { formatINR, formatNumberIN } from '../utils/format';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ParallaxSection } from '../components/ParallaxSection';

const CafeScene = lazy(() =>
  import('../three/CafeScene').then((m) => ({ default: m.CafeScene })),
);
const ScrollScene = lazy(() =>
  import('../three/ScrollScene').then((m) => ({ default: m.ScrollScene })),
);
const DataRoom = lazy(() =>
  import('../three/DataRoom').then((m) => ({ default: m.DataRoom })),
);

export const HomePage: React.FC = () => {
  usePageMeta(
    'Bidholi Cafe — The Cafe Dashboard',
    'An interactive café analytics and ordering platform that transforms sales data into meaningful business insights.',
  );

  const reducedMotion = useReducedMotion();
  const [records, setRecords] = useState<SalesRecord[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [storyStage, setStoryStage] = useState(0);

  const storyContainerRef = useRef<HTMLDivElement>(null);
  const dataTransformRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: storyContainerRef,
    offset: ['start start', 'end end'],
  });

  const { scrollYProgress: dataScrollProgress } = useScroll({
    target: dataTransformRef,
    offset: ['start center', 'end center'],
  });

  const bgLayerY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [0, -60]);
  const midLayerY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [20, -110]);
  const fgLayerY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [40, -160]);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (v) => {
      scrollProgressRef.current = v;
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  useEffect(() => {
    const unsubscribe = dataScrollProgress.on('change', (v) => {
      const idx = Math.min(4, Math.max(0, Math.floor(v * 5)));
      setStoryStage(idx);
    });
    return () => unsubscribe();
  }, [dataScrollProgress]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    let active = true;
    getSalesData().then((res) => {
      if (active) setRecords(res.data);
    });
    return () => {
      active = false;
    };
  }, []);

  const analytics = useMemo(() => computeAnalytics(records), [records]);
  const insights = useMemo(() => generateInsights(analytics).slice(0, 3), [analytics]);
  const recommendations = useMemo(() => generateRecommendations(analytics).slice(0, 3), [analytics]);
  const sampleOrders = useMemo(() => records.slice(0, 5), [records]);

  const dataStorySteps = useMemo(
    () => [
      {
        stage: 0,
        metric: `${formatNumberIN(analytics.totalOrders || 984)} Orders`,
        caption: 'Order particles appear as tickets flow through the café.',
      },
      {
        stage: 1,
        metric: `${formatNumberIN(analytics.itemsSold || 1869)} Items Sold`,
        caption: 'Particles organize into Coffee, Tea, Food, Snacks, and Dessert clusters.',
      },
      {
        stage: 2,
        metric: `${formatINR(analytics.totalRevenue || 214240)} Revenue`,
        caption: 'Category groups rise into proportional revenue towers.',
      },
      {
        stage: 3,
        metric: `${analytics.peakHour.label || '19:00'} Peak Hour`,
        caption: 'The scene warms toward evening campus rush hour.',
      },
      {
        stage: 4,
        metric: `${analytics.topProduct.item || 'Cold Coffee'} — Top Item`,
        caption: 'The highest-earning beverage stands highlighted in the front.',
      },
    ],
    [analytics],
  );

  return (
    <div className="bg-[#120E0C] text-[#F7F4EE]">
      {/* ROOM 01: 3D CAFE ENTRANCE & SCROLL STORY */}
      <div ref={storyContainerRef} className="relative">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <Suspense
            fallback={
              <div className="w-full h-full bg-gradient-to-b from-[#1A1310] to-[#120E0C] flex items-center justify-center">
                <p className="text-sm text-[#C8BCAE]">Entering Bidholi Cafe 3D Space...</p>
              </div>
            }
          >
            <CafeScene scrollProgressRef={scrollProgressRef} />
          </Suspense>

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120E0C]/85 via-[#120E0C]/45 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#120E0C] to-transparent"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 -mt-[100vh]">
          {/* HERO SECTION */}
          <section className="min-h-screen flex items-center pt-16 pb-20 px-4 sm:px-8 max-w-[1320px] mx-auto">
            <motion.div style={{ y: fgLayerY }} className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E09F5A]">
                Room 01 · Café Entrance
              </p>
              <h1 className="mt-4 font-display text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-[#F7F4EE] text-balance leading-[1.06]">
                BIDHOLI CAFE
              </h1>
              <p className="mt-4 font-display text-xl sm:text-2xl text-[#E8DFD3] text-balance">
                Where Every Order Becomes Insight.
              </p>
              <p className="mt-3 text-base sm:text-lg text-[#B9ACA0] max-w-xl leading-relaxed">
                The Cafe Dashboard: Making Sense of Sales Data. Step inside our spatial café and follow how daily counter orders transform into business intelligence.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/dashboard"
                  data-magnetic="true"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#D48C46] text-[#120E0C] text-sm font-semibold hover:bg-[#E09F5A] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore the Data</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/menu"
                  data-magnetic="true"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/25 bg-[#1C1613]/80 text-[#F7F4EE] text-sm font-medium hover:bg-[#2A211C] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>View Menu</span>
                </Link>
              </div>
            </motion.div>
          </section>

          {/* SECTION 1 */}
          <section className="min-h-[70vh] flex items-center px-4 sm:px-8 py-14 max-w-[1320px] mx-auto">
            <motion.div
              style={{ y: midLayerY }}
              className="max-w-xl bg-[#181310]/88 border border-[#342A23] rounded-xl p-7 sm:p-9"
            >
              <p className="text-xs font-mono-tabular text-[#E09F5A]">01. The Physical Café</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F7F4EE] text-balance">
                Welcome to Bidholi Cafe.
              </h2>
              <p className="mt-3 text-base text-[#C8BCAE] leading-relaxed">
                Behind every espresso pulled at the walnut counter and every plate served across our tables lies a continuous stream of operational signals—capturing what guests prefer, when queues build, and how revenue flows through the day.
              </p>
            </motion.div>
          </section>

          {/* SECTION 2 */}
          <section className="min-h-[80vh] flex items-center justify-end px-4 sm:px-8 py-14 max-w-[1320px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
              <motion.div
                style={{ y: bgLayerY }}
                className="lg:col-span-6 bg-[#181310]/88 border border-[#342A23] rounded-xl p-7 sm:p-9"
              >
                <p className="text-xs font-mono-tabular text-[#E09F5A]">02. Capturing Signals</p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F7F4EE] text-balance">
                  Every customer leaves behind more than an order.
                </h2>
                <p className="mt-3 text-base text-[#C8BCAE] leading-relaxed">
                  Each ticket records exact timestamps, item combinations, categories, quantities, and basket totals. Over 30 days, {formatNumberIN(analytics.totalOrders || 984)} orders accumulate into {formatNumberIN(analytics.recordCount || 1398)} structured line records.
                </p>
              </motion.div>

              <motion.div style={{ y: fgLayerY }} className="lg:col-span-6 space-y-3">
                {sampleOrders.map((rec, idx) => (
                  <div
                    key={`${rec['Order ID']}-${idx}`}
                    data-cursor="card"
                    className="bg-[#1E1714]/92 border border-[#382D26] rounded-lg px-4 py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#F7F4EE] truncate">
                        {rec.Item} <span className="text-[#A89A8B]">· {rec.Category}</span>
                      </p>
                      <p className="text-xs font-mono-tabular text-[#9A8B7C]">
                        Order #{rec['Order ID']} · {rec.Timestamp}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono-tabular font-semibold text-[#E09F5A]">
                        {formatINR(rec['Revenue (₹)'])}
                      </p>
                      <p className="text-xs font-mono-tabular text-[#A89A8B]">
                        Qty {rec.Quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </section>

          {/* SECTION 3 */}
          <section className="min-h-[75vh] flex items-center px-4 sm:px-8 py-16 max-w-[1320px] mx-auto">
            <motion.div style={{ y: midLayerY }} className="w-full">
              <div className="max-w-2xl mb-8">
                <p className="text-xs font-mono-tabular text-[#E09F5A]">03. Structured Dimensions</p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F7F4EE] text-balance">
                  Every order becomes data.
                </h2>
                <p className="mt-2 text-base text-[#C8BCAE]">
                  Raw counter transactions organize naturally into five analytical dimensions ready for exploration.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Orders', value: formatNumberIN(analytics.totalOrders || 984), note: 'Unique tickets', icon: ShoppingBag },
                  { label: 'Revenue', value: formatINR(analytics.totalRevenue || 214240), note: '30-day total', icon: TrendingUp },
                  { label: 'Items', value: formatNumberIN(analytics.itemsSold || 1869), note: 'Units served', icon: Coffee },
                  { label: 'Time', value: analytics.peakHour.label || '19:00', note: 'Peak hour', icon: Clock },
                  { label: 'Products', value: analytics.topProduct.item || 'Cold Coffee', note: 'Top performer', icon: Layers },
                ].map((dim) => {
                  const Icon = dim.icon;
                  return (
                    <div
                      key={dim.label}
                      data-cursor="card"
                      className="bg-[#181310]/90 border border-[#342A23] rounded-xl p-5"
                    >
                      <div className="flex items-center justify-between text-xs text-[#A89A8B]">
                        <span>{dim.label}</span>
                        <Icon className="w-4 h-4 text-[#E09F5A]" aria-hidden="true" />
                      </div>
                      <p className="mt-3 font-mono-tabular text-xl font-semibold text-[#F7F4EE] truncate">
                        {dim.value}
                      </p>
                      <p className="mt-1 text-xs text-[#9A8B7C]">{dim.note}</p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </section>
        </div>
      </div>

      {/* PARALLAX DATA STORYTELLING STAGE (ScrollScene transforming 984 Orders -> Cold Coffee Leader) */}
      <section ref={dataTransformRef} className="bg-[#14100E] border-t border-[#2A211C] py-20 px-4 sm:px-8">
        <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#E09F5A]">
              Live Data Morphogenesis
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7F4EE]">
              Watch orders become intelligence.
            </h2>
            <p className="text-sm text-[#B9ACA0] pb-2">
              Scroll or select any milestone below to watch the 3D spatial dataset reorganize.
            </p>

            <div className="space-y-2.5">
              {dataStorySteps.map((step) => {
                const active = storyStage === step.stage;
                return (
                  <button
                    key={step.stage}
                    type="button"
                    onClick={() => setStoryStage(step.stage)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      active
                        ? 'bg-[#231B16] border-[#D48C46] text-[#F7F4EE]'
                        : 'bg-[#191411] border-[#2C231D] text-[#A89A8B] hover:border-[#4A3B31]'
                    }`}
                  >
                    <p className="font-mono-tabular text-sm font-semibold text-[#E09F5A]">
                      {step.metric}
                    </p>
                    <p className="text-xs mt-1 leading-relaxed">{step.caption}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 h-[360px] sm:h-[440px] rounded-2xl overflow-hidden border border-[#2F251F] bg-[#120E0C]">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center text-sm text-[#A89A8B]">
                  Loading 3D Data Transformation...
                </div>
              }
            >
              <ScrollScene activeStage={storyStage} />
            </Suspense>
          </div>
        </div>
      </section>

      {/* SECTION 4: TRANSITION TO ANALYTICAL DAYLIGHT */}
      <section className="bg-[#F7F4EE] text-[#1A1512] py-24 px-4 sm:px-8 border-t border-[#E4DDD2]">
        <div className="max-w-[1320px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <ParallaxSection speed="slow" className="lg:col-span-5">
              <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#9A5018]">
                04. Visual Synthesis
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1A1512] text-balance">
                But numbers alone don&apos;t tell the story.
              </h2>
              <p className="mt-4 text-base text-[#5E544C] leading-relaxed">
                A spreadsheet of 1,398 transactions hides patterns in plain sight. Plotting daily revenue and hourly volume immediately reveals weekend surges, evening peaks, and product leaders.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1A1512] text-[#F7F4EE] text-sm font-semibold hover:bg-[#312822] transition-colors"
                >
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                  <span>Enter The Sales Data Room</span>
                </Link>
              </div>
            </ParallaxSection>

            <ParallaxSection speed="medium" className="lg:col-span-7">
              <div data-cursor="chart" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
                <div className="flex items-baseline justify-between mb-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#1A1512]">30-Day Revenue Trajectory</h3>
                    <p className="text-xs text-[#6B5F55]">Live preview from Bidholi Cafe sales dataset</p>
                  </div>
                  <span className="font-mono-tabular text-sm font-semibold text-[#B45309]">
                    {formatINR(analytics.totalRevenue)}
                  </span>
                </div>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.dailySeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="homeRevGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#B45309" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#B45309" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="shortDate"
                        tick={{ fill: '#6B5F55', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={20}
                      />
                      <YAxis
                        tick={{ fill: '#6B5F55', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                        width={46}
                      />
                      <Tooltip
                        formatter={(value) => [formatINR(Number(value ?? 0)), 'Revenue']}
                        contentStyle={{
                          backgroundColor: '#1A1512',
                          border: '1px solid #342A23',
                          borderRadius: '8px',
                          color: '#F7F4EE',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#B45309"
                        strokeWidth={2.2}
                        fill="url(#homeRevGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </ParallaxSection>
          </div>
        </div>
      </section>

      {/* SECTION 5: Data becomes insight */}
      <section className="bg-[#EFEAE0] text-[#1A1512] py-24 px-4 sm:px-8 border-t border-[#E4DDD2]">
        <div className="max-w-[1320px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#9A5018]">
                05. The Cafe Dashboard Revealed
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1A1512]">
                Data becomes insight.
              </h2>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#9A5018] hover:text-[#7A3D10]"
            >
              <span>Inspect all 7 charts &amp; filters</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {insights.map((ins) => (
              <article key={ins.id} data-cursor="card" className="bg-white border border-[#E4DDD2] rounded-xl p-6">
                <p className="text-xs text-[#6B5F55]">{ins.metricLabel}</p>
                <h3 className="mt-2 text-lg font-semibold text-[#1A1512]">{ins.headline}</h3>
                <p className="mt-2 text-sm text-[#5E544C] leading-relaxed">{ins.evidence}</p>
              </article>
            ))}
          </div>

          {!isMobile && (
            <div data-cursor="spatial">
              <div className="mb-4 flex items-baseline justify-between">
                <h3 className="font-display text-2xl font-semibold text-[#1A1512]">The Sales Data Room</h3>
                <span className="text-xs text-[#5E544C]">Interactive 3D product &amp; hourly revenue room</span>
              </div>
              <Suspense
                fallback={
                  <div className="h-[460px] rounded-xl bg-[#120E0C] flex items-center justify-center text-[#C8BCAE] text-sm">
                    Loading Sales Data Room...
                  </div>
                }
              >
                <DataRoom
                  items={analytics.productSeries}
                  hourlySeries={analytics.hourlySeries}
                />
              </Suspense>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6: Insights become decisions */}
      <section className="bg-[#F7F4EE] text-[#1A1512] py-24 px-4 sm:px-8 border-t border-[#E4DDD2]">
        <div className="max-w-[1320px] mx-auto">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#15803D]">
              06. Operational Impact
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1A1512]">
              Insights become decisions.
            </h2>
            <p className="mt-3 text-base text-[#5E544C]">
              Every order feeds the loop: place a live order on the Menu, track it in the Café Control Room, and watch business intelligence sharpen café operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recommendations.map((rec) => (
              <article key={rec.id} className="bg-white border border-[#E4DDD2] rounded-xl p-6 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-mono-tabular text-[#15803D]">Priority: {rec.priority}</p>
                  <h3 className="mt-2 text-lg font-semibold text-[#1A1512]">{rec.title}</h3>
                  <p className="mt-2 text-sm text-[#5E544C] leading-relaxed">{rec.recommendedAction}</p>
                </div>
                <p className="pt-3 border-t border-[#EFEAE0] text-xs text-[#6B5F55]">
                  {rec.calculatedTrigger}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-12 p-8 rounded-xl bg-[#1A1512] text-[#F7F4EE] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-semibold">
                Ready to explore the live analytics &amp; ordering loop?
              </h3>
              <p className="mt-1.5 text-sm text-[#C8BCAE]">
                Step into The Sales Data Room or place a live café order at the Menu Counter.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/dashboard"
                data-magnetic="true"
                className="px-5 py-3 rounded-lg bg-[#D48C46] text-[#120E0C] text-sm font-semibold hover:bg-[#E09F5A] transition-colors whitespace-nowrap"
              >
                Go to Dashboard
              </Link>
              <Link
                to="/menu"
                data-magnetic="true"
                className="px-5 py-3 rounded-lg border border-white/25 text-[#F7F4EE] text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Order from Menu
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
