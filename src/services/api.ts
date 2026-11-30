import { API_BASE_URL, API_TIMEOUT_MS } from '../config/env';
import {
  buildFallbackSalesRecords,
  FALLBACK_MENU,
  FALLBACK_SALES_SUMMARY,
} from '../data/fallbackSalesData';
import {
  AdminStats,
  CreateOrderPayload,
  CreateOrderResponse,
  MenuItem,
  Order,
  OrderLineItem,
  OrderStatus,
  SalesRecord,
  SalesSummary,
} from '../types/cafe';

export interface ApiResult<T> {
  data: T;
  source: 'live' | 'cached';
  errorMessage?: string;
}

class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
    });

    const text = await response.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      throw new ApiError('Received an unexpected response format from the server.', response.status);
    }

    if (!response.ok) {
      const msg =
        parsed && typeof parsed === 'object' && 'error' in parsed
          ? String((parsed as { error: unknown }).error)
          : `Request failed (${response.status})`;
      throw new ApiError(msg, response.status);
    }

    return parsed as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Connection timed out while contacting Bidholi Cafe API.');
    }
    throw new ApiError('Unable to reach the Bidholi Cafe server right now.');
  } finally {
    window.clearTimeout(timer);
  }
}

function normalizeOrderStatus(raw: unknown): OrderStatus {
  const val = String(raw || 'Pending').trim().toLowerCase();
  if (val === 'preparing') return 'Preparing';
  if (val === 'ready') return 'Ready';
  if (val === 'completed') return 'Completed';
  if (val === 'cancelled' || val === 'canceled') return 'Cancelled';
  return 'Pending';
}

function normalizeOrderItems(rawItems: unknown): OrderLineItem[] {
  let list: unknown[] = [];
  if (Array.isArray(rawItems)) {
    list = rawItems;
  } else if (typeof rawItems === 'string') {
    try {
      const parsed = JSON.parse(rawItems);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  return list
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry) => ({
      id: typeof entry.id === 'number' ? entry.id : undefined,
      name: String(entry.name || entry.item || 'Cafe Item'),
      price: Number(entry.price ?? entry.unitPrice ?? 0),
      quantity: Math.max(1, Number(entry.quantity ?? entry.qty ?? 1)),
    }));
}

function normalizeOrder(raw: Record<string, unknown>): Order {
  const items = normalizeOrderItems(raw.items ?? raw.orderItems);
  const computedTotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const total = Number(raw.total ?? raw.totalAmount ?? raw.amount ?? computedTotal);
  return {
    id: (raw.id ?? raw.orderId ?? raw._id ?? '') as string | number,
    customerName: String(raw.customerName ?? raw.customer_name ?? raw.name ?? 'Guest Customer'),
    phone: String(raw.phone ?? raw.customerPhone ?? ''),
    address: String(raw.address ?? raw.deliveryAddress ?? ''),
    items,
    total: Number.isFinite(total) ? total : computedTotal,
    status: normalizeOrderStatus(raw.status),
    createdAt: String(raw.createdAt ?? raw.created_at ?? raw.timestamp ?? new Date().toISOString()),
  };
}

export async function getMenu(): Promise<ApiResult<MenuItem[]>> {
  try {
    const raw = await fetchJson<MenuItem[]>('/api/menu');
    if (!Array.isArray(raw) || raw.length === 0) {
      return { data: FALLBACK_MENU, source: 'cached' };
    }
    return { data: raw, source: 'live' };
  } catch (err) {
    return {
      data: FALLBACK_MENU,
      source: 'cached',
      errorMessage: err instanceof Error ? err.message : 'Unable to fetch live menu.',
    };
  }
}

export async function createOrder(payload: CreateOrderPayload): Promise<CreateOrderResponse> {
  const raw = await fetchJson<Record<string, unknown>>('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      customerName: payload.customerName,
      phone: payload.phone,
      address: payload.address,
      items: payload.items,
      total: payload.total,
    }),
  });

  const orderObj =
    raw.order && typeof raw.order === 'object' ? (raw.order as Record<string, unknown>) : raw;
  const orderId =
    orderObj.id ?? orderObj.orderId ?? raw.orderId ?? raw.id ?? `BC-${Date.now().toString().slice(-6)}`;

  return {
    orderId: orderId as string | number,
    status: String(orderObj.status ?? 'Pending'),
    message: typeof raw.message === 'string' ? raw.message : undefined,
  };
}

export async function getOrders(): Promise<ApiResult<Order[]>> {
  try {
    const raw = await fetchJson<unknown>('/api/orders');
    const list = Array.isArray(raw)
      ? raw
      : raw && typeof raw === 'object' && Array.isArray((raw as { orders?: unknown[] }).orders)
        ? (raw as { orders: unknown[] }).orders
        : [];
    const normalized = list
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map(normalizeOrder)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { data: normalized, source: 'live' };
  } catch (err) {
    return {
      data: [],
      source: 'cached',
      errorMessage: err instanceof Error ? err.message : 'Unable to load orders.',
    };
  }
}

export async function getStats(): Promise<ApiResult<AdminStats>> {
  try {
    const raw = await fetchJson<Record<string, unknown>>('/api/stats');
    return {
      data: {
        totalOrders: Number(raw.totalOrders ?? 0),
        pending: Number(raw.pending ?? 0),
        preparing: Number(raw.preparing ?? 0),
        ready: Number(raw.ready ?? 0),
        completed: Number(raw.completed ?? 0),
        cancelled: Number(raw.cancelled ?? 0),
        revenue: Number(raw.revenue ?? 0),
      },
      source: 'live',
    };
  } catch (err) {
    return {
      data: {
        totalOrders: 0,
        pending: 0,
        preparing: 0,
        ready: 0,
        completed: 0,
        cancelled: 0,
        revenue: 0,
      },
      source: 'cached',
      errorMessage: err instanceof Error ? err.message : 'Unable to load live order statistics.',
    };
  }
}

export async function updateOrderStatus(
  id: string | number,
  status: OrderStatus,
): Promise<{ success: boolean; status: OrderStatus }> {
  const raw = await fetchJson<Record<string, unknown>>(`/api/orders/${encodeURIComponent(String(id))}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

  return {
    success: true,
    status: normalizeOrderStatus(raw.status ?? status),
  };
}

export async function getSalesSummary(): Promise<ApiResult<SalesSummary>> {
  try {
    const raw = await fetchJson<SalesSummary>('/api/sales/summary');
    if (!raw || !raw.kpis) {
      return { data: FALLBACK_SALES_SUMMARY, source: 'cached' };
    }
    return { data: raw, source: 'live' };
  } catch (err) {
    return {
      data: FALLBACK_SALES_SUMMARY,
      source: 'cached',
      errorMessage: err instanceof Error ? err.message : 'Using cached sales summary.',
    };
  }
}

let cachedFallbackRecords: SalesRecord[] | null = null;

export async function getSalesData(): Promise<ApiResult<SalesRecord[]>> {
  try {
    const raw = await fetchJson<SalesRecord[]>('/api/sales/data');
    if (!Array.isArray(raw) || raw.length === 0) {
      if (!cachedFallbackRecords) cachedFallbackRecords = buildFallbackSalesRecords();
      return { data: cachedFallbackRecords, source: 'cached' };
    }
    return { data: raw, source: 'live' };
  } catch (err) {
    if (!cachedFallbackRecords) cachedFallbackRecords = buildFallbackSalesRecords();
    return {
      data: cachedFallbackRecords,
      source: 'cached',
      errorMessage: err instanceof Error ? err.message : 'Using cached sales records.',
    };
  }
}
