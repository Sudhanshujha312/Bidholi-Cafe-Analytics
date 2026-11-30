import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coffee,
  IndianRupee,
  RefreshCw,
  Search,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getOrders, getSalesSummary, getStats, updateOrderStatus } from '../services/api';
import { AdminStats, Order, OrderStatus, SalesSummary } from '../types/cafe';
import { formatINR, formatNumberIN } from '../utils/format';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReducedMotion } from '../hooks/useReducedMotion';

const AdminControlRoom = lazy(() =>
  import('../three/AdminControlRoom').then((m) => ({ default: m.AdminControlRoom })),
);

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: 'text-[#B45309] bg-[#FEF3C7]',
  Preparing: 'text-[#1D4ED8] bg-[#DBEAFE]',
  Ready: 'text-[#0F766E] bg-[#CCFBF1]',
  Completed: 'text-[#15803D] bg-[#DCFCE7]',
  Cancelled: 'text-[#B91C1C] bg-[#FEE2E2]',
};

const PIPELINE_PROGRESS: Record<OrderStatus, number> = {
  Pending: 25,
  Preparing: 58,
  Ready: 88,
  Completed: 100,
  Cancelled: 0,
};

export const AdminPage: React.FC = () => {
  usePageMeta(
    'Café Control Room — Bidholi Cafe',
    'Live Café Control Room: manage incoming orders, animate preparation pipeline transitions, and track operational revenue.',
  );

  const reducedMotion = useReducedMotion();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | number | null>(null);
  const [updatingId, setUpdatingId] = useState<string | number | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    const [ordersRes, statsRes, summaryRes] = await Promise.all([
      getOrders(),
      getStats(),
      getSalesSummary(),
    ]);
    setOrders(ordersRes.data);
    setStats(statsRes.data);
    setSummary(summaryRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const computedCounts = useMemo(() => {
    const counts = {
      totalOrders: orders.length,
      pending: 0,
      preparing: 0,
      ready: 0,
      completed: 0,
      cancelled: 0,
      revenue: 0,
    };

    for (const o of orders) {
      if (o.status === 'Pending') counts.pending++;
      else if (o.status === 'Preparing') counts.preparing++;
      else if (o.status === 'Ready') counts.ready++;
      else if (o.status === 'Completed') counts.completed++;
      else if (o.status === 'Cancelled') counts.cancelled++;

      if (o.status !== 'Cancelled') {
        counts.revenue += o.total;
      }
    }

    if (stats && orders.length === 0) {
      return {
        totalOrders: stats.totalOrders,
        pending: stats.pending,
        preparing: stats.preparing,
        ready: stats.ready,
        completed: stats.completed,
        cancelled: stats.cancelled,
        revenue: stats.revenue,
      };
    }

    return counts;
  }, [orders, stats]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(o.id).toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const activeQueue = useMemo(
    () => filteredOrders.filter((o) => o.status !== 'Completed' && o.status !== 'Cancelled'),
    [filteredOrders],
  );
  const historyQueue = useMemo(
    () => filteredOrders.filter((o) => o.status === 'Completed' || o.status === 'Cancelled'),
    [filteredOrders],
  );

  const handleStatusChange = async (orderId: string | number, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    setFeedbackMsg(null);
    const previousOrders = orders;

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );

    try {
      await updateOrderStatus(orderId, nextStatus);
      setFeedbackMsg({
        type: 'ok',
        text: `Order #${orderId} transitioned to ${nextStatus}.`,
      });
      const statsRes = await getStats();
      setStats(statsRes.data);
    } catch (err) {
      setOrders(previousOrders);
      setFeedbackMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update order status.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const statusChartData = useMemo(
    () => [
      { status: 'Pending', count: computedCounts.pending, color: '#B45309' },
      { status: 'Preparing', count: computedCounts.preparing, color: '#1D4ED8' },
      { status: 'Ready', count: computedCounts.ready, color: '#0F766E' },
      { status: 'Completed', count: computedCounts.completed, color: '#15803D' },
      { status: 'Cancelled', count: computedCounts.cancelled, color: '#B91C1C' },
    ],
    [computedCounts],
  );

  const renderOrderCard = (order: Order) => {
    const isExpanded = expandedOrderId === order.id;
    const isUpdating = updatingId === order.id;
    const progress = PIPELINE_PROGRESS[order.status];

    return (
      <motion.div
        key={order.id}
        layout={!reducedMotion}
        initial={reducedMotion ? undefined : { opacity: 0, y: 10 }}
        animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
        exit={reducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.25 }}
        className="py-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
              aria-expanded={isExpanded}
              className="inline-flex items-center gap-1.5 font-mono-tabular text-sm font-semibold text-[#1A1512] hover:text-[#B45309]"
            >
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
              <span>#{order.id}</span>
            </button>

            <div>
              <p className="text-sm font-semibold text-[#1A1512]">{order.customerName}</p>
              <p className="text-xs text-[#6B5F55] font-mono-tabular">
                {order.phone} · {new Date(order.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-tabular text-sm font-semibold text-[#1A1512]">
              {formatINR(order.total)}
            </span>

            <span
              className={`px-2.5 py-1 rounded-md text-xs font-semibold ${STATUS_STYLE[order.status]}`}
            >
              {order.status}
            </span>

            <label className="sr-only" htmlFor={`status-${order.id}`}>
              Update status for order {order.id}
            </label>
            <select
              id={`status-${order.id}`}
              value={order.status}
              disabled={isUpdating}
              onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
              className="px-3 py-1.5 rounded-lg border border-[#D8CFC2] bg-[#F7F4EE] text-xs font-medium focus:border-[#B45309] focus:outline-none disabled:opacity-50"
            >
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visual Pipeline Progress Track */}
        {order.status !== 'Cancelled' && (
          <div className="mt-3 max-w-md">
            <div className="h-1.5 w-full rounded-full bg-[#EFEAE0] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progress}%`,
                  backgroundColor:
                    order.status === 'Completed'
                      ? '#15803D'
                      : order.status === 'Ready'
                        ? '#0F766E'
                        : order.status === 'Preparing'
                          ? '#2563EB'
                          : '#B45309',
                }}
              />
            </div>
          </div>
        )}

        {isExpanded && (
          <div className="mt-4 ml-0 md:ml-6 p-4 rounded-lg bg-[#FAF8F4] border border-[#E4DDD2] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="font-semibold text-[#1A1512] mb-1.5">Delivery / Table Address</p>
              <p className="text-[#5E544C]">{order.address || 'Counter Pickup'}</p>
            </div>
            <div>
              <p className="font-semibold text-[#1A1512] mb-1.5">Order Items</p>
              <ul className="space-y-1">
                {order.items.map((it, idx) => (
                  <li key={idx} className="flex justify-between text-[#5E544C]">
                    <span>
                      {it.name} × {it.quantity}
                    </span>
                    <span className="font-mono-tabular font-medium text-[#1A1512]">
                      {formatINR(it.price * it.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1A1512]">
      {/* Dark Control Room Spatial Banner */}
      <section className="bg-[#120E0C] text-[#F7F4EE] pt-24 pb-10 px-4 sm:px-8 border-b border-[#2C231D]">
        <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E09F5A]">
              Room 06 · Café Control Room
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F7F4EE]">
              Order Administration
            </h1>
            <p className="text-sm sm:text-base text-[#C8BCAE] max-w-xl">
              Monitor live kitchen throughput from Pending to Completed, update preparation states, and inspect operational metrics.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={loadAdminData}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#231B16] border border-[#3B2F27] text-xs font-semibold text-[#F7F4EE] hover:bg-[#312620] transition-colors whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Refresh Control Room</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 h-[190px] sm:h-[210px] rounded-xl overflow-hidden border border-[#2C231D] bg-[#120E0C]">
            <Suspense fallback={null}>
              <AdminControlRoom
                pending={computedCounts.pending}
                preparing={computedCounts.preparing}
                ready={computedCounts.ready}
                completed={computedCounts.completed}
              />
            </Suspense>
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 space-y-10">
        {/* Live Status Summary Grid */}
        <section aria-label="Order Status Summary" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3.5">
          {[
            { label: 'Total Orders', value: computedCounts.totalOrders, isCurrency: false, icon: ShoppingBag },
            { label: 'Pending', value: computedCounts.pending, isCurrency: false, icon: Clock },
            { label: 'Preparing', value: computedCounts.preparing, isCurrency: false, icon: Coffee },
            { label: 'Ready', value: computedCounts.ready, isCurrency: false, icon: CheckCircle2 },
            { label: 'Completed', value: computedCounts.completed, isCurrency: false, icon: CheckCircle2 },
            { label: 'Cancelled', value: computedCounts.cancelled, isCurrency: false, icon: XCircle },
            { label: 'Live Revenue', value: computedCounts.revenue, isCurrency: true, icon: IndianRupee },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white border border-[#E4DDD2] rounded-xl p-4">
                <div className="flex items-center justify-between text-xs text-[#6B5F55]">
                  <span className="truncate">{stat.label}</span>
                  <Icon className="w-3.5 h-3.5 text-[#9A5018] shrink-0" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono-tabular text-xl font-semibold text-[#1A1512] truncate">
                  <AnimatedNumber
                    value={stat.value}
                    formatter={(v) =>
                      stat.isCurrency ? formatINR(Math.round(v)) : formatNumberIN(Math.round(v))
                    }
                    durationMs={360}
                  />
                </p>
              </div>
            );
          })}
        </section>

        {feedbackMsg && (
          <div
            role="status"
            className={`px-4 py-3 rounded-lg border text-xs font-medium ${
              feedbackMsg.type === 'ok'
                ? 'bg-[#DCFCE7] border-[#BBF7D0] text-[#166534]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            {feedbackMsg.text}
          </div>
        )}

        {/* Search & Status Filters + Active & History Queues */}
        <section aria-label="Order Queue Management" className="bg-white border border-[#E4DDD2] rounded-xl p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter orders by status"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAE3D8] rounded-lg"
            >
              {(['All', ...ORDER_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === status
                      ? 'bg-white text-[#1A1512] shadow-sm'
                      : 'text-[#5E544C] hover:text-[#1A1512]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#6B5F55] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order ID, name, phone..."
                aria-label="Search orders"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8CFC2] bg-[#F7F4EE] text-xs focus:border-[#B45309] focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 py-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 rounded-lg bg-[#EFEAE0] animate-pulse" />
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-12 text-center border-t border-[#EFEAE0]">
              <p className="font-display text-xl font-semibold text-[#1A1512]">
                {orders.length === 0 ? 'No active live orders yet' : 'No matching orders found'}
              </p>
              <p className="mt-1.5 text-sm text-[#5E544C] max-w-md mx-auto">
                {orders.length === 0
                  ? 'Place a fresh order from the Menu Counter to watch it enter the Café Control Room.'
                  : 'Try clearing your search term or selecting All statuses.'}
              </p>
              {orders.length === 0 && (
                <Link
                  to="/menu"
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#B45309] text-white text-sm font-semibold hover:bg-[#9A4507] transition-colors"
                >
                  Place an Order on Menu
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {activeQueue.length > 0 && (
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#9A5018] pb-2 border-b border-[#EFEAE0]">
                    Active Preparation Queue ({activeQueue.length})
                  </h2>
                  <div className="divide-y divide-[#EFEAE0]">
                    <AnimatePresence initial={false}>
                      {activeQueue.map(renderOrderCard)}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {historyQueue.length > 0 && (
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5E544C] pb-2 border-b border-[#EFEAE0]">
                    Completed &amp; Archived History ({historyQueue.length})
                  </h2>
                  <div className="divide-y divide-[#EFEAE0]">
                    <AnimatePresence initial={false}>
                      {historyQueue.map(renderOrderCard)}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Admin Analytics Section */}
        <section aria-label="Operational Analytics" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E4DDD2] rounded-xl p-6">
            <h2 className="text-base font-semibold text-[#1A1512]">Live Queue Status Breakdown</h2>
            <p className="text-xs text-[#6B5F55] mt-0.5 mb-4">
              Distribution of active and fulfilled live orders
            </p>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE3D8" vertical={false} />
                  <XAxis dataKey="status" tick={{ fill: '#5E544C', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#5E544C', fontSize: 11 }} tickLine={false} axisLine={false} width={32} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[5, 5, 0, 0]} barSize={40}>
                    {statusChartData.map((entry) => (
                      <Cell key={entry.status} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#E4DDD2] rounded-xl p-6">
            <h2 className="text-base font-semibold text-[#1A1512]">Popular Items (30-Day Dataset Reference)</h2>
            <p className="text-xs text-[#6B5F55] mt-0.5 mb-4">
              Units sold across Bidholi Cafe menu items ({formatINR(summary?.kpis.revenue ?? 214240)} baseline)
            </p>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary?.topItems ?? []} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE3D8" vertical={false} />
                  <XAxis dataKey="item" tick={{ fill: '#5E544C', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#5E544C', fontSize: 11 }} tickLine={false} axisLine={false} width={38} />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#B45309" radius={[5, 5, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
