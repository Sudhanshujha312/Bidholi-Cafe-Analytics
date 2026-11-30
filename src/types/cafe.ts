export type MenuCategory = 'Coffee' | 'Tea' | 'Food' | 'Snacks' | 'Dessert';

export interface MenuItem {
  id: number;
  name: string;
  category: MenuCategory | string;
  description: string;
  price: number;
  image: string;
  available: number | boolean;
}

export interface CartItem {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';

export interface OrderLineItem {
  id?: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number | string;
  customerName: string;
  phone: string;
  address: string;
  items: OrderLineItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CreateOrderPayload {
  customerName: string;
  phone: string;
  address: string;
  items: {
    id: number;
    name: string;
    price: number;
    quantity: number;
  }[];
  total: number;
}

export interface CreateOrderResponse {
  orderId: string | number;
  status: string;
  message?: string;
}

export interface AdminStats {
  totalOrders: number;
  pending: number;
  preparing: number;
  ready: number;
  completed: number;
  cancelled: number;
  revenue: number;
}

export interface SalesRecord {
  'Order ID': number;
  Timestamp: string;
  Date: string;
  Day: string;
  'Day Type': 'Weekday' | 'Weekend' | string;
  Hour: number;
  Item: string;
  Category: MenuCategory | string;
  Quantity: number;
  'Unit Price (₹)': number;
  'Revenue (₹)': number;
}

export interface SalesSummary {
  kpis: {
    revenue: number;
    orders: number;
    itemsSold: number;
    averageOrderValue: number;
  };
  topItems: {
    item: string;
    quantity: number;
    revenue: number;
    category: string;
  }[];
  salesByHour: {
    hour: number;
    revenue: number;
  }[];
  dayType: {
    type: string;
    revenue: number;
  }[];
  dailySales: {
    date: string;
    revenue: number;
  }[];
}

export type DateRangePreset = 'today' | '7d' | '30d' | 'custom';

export interface ComputedAnalytics {
  totalRevenue: number;
  totalOrders: number;
  itemsSold: number;
  averageOrderValue: number;
  peakHour: {
    hour: number;
    label: string;
    revenue: number;
    orders: number;
  };
  topProduct: {
    item: string;
    category: string;
    revenue: number;
    quantity: number;
    sharePct: number;
  };
  strongestCategory: {
    category: string;
    revenue: number;
    quantity: number;
    sharePct: number;
  };
  highestSalesDay: {
    date: string;
    dayName: string;
    revenue: number;
    orders: number;
  };
  weekendSharePct: number;
  weekdayRevenue: number;
  weekendRevenue: number;
  dailySeries: {
    date: string;
    shortDate: string;
    revenue: number;
    orders: number;
    items: number;
    avgOrderValue: number;
  }[];
  hourlySeries: {
    hour: number;
    label: string;
    revenue: number;
    orders: number;
    items: number;
    isPeak: boolean;
  }[];
  productSeries: {
    item: string;
    category: string;
    revenue: number;
    quantity: number;
    sharePct: number;
  }[];
  categorySeries: {
    category: string;
    revenue: number;
    quantity: number;
    sharePct: number;
  }[];
  dayTypeSeries: {
    type: string;
    revenue: number;
    orders: number;
    sharePct: number;
  }[];
  recordCount: number;
  dayCount: number;
}

export interface DataInsight {
  id: string;
  metricLabel: string;
  headline: string;
  evidence: string;
  source: 'calculated';
}

export interface BusinessRecommendation {
  id: string;
  title: string;
  calculatedTrigger: string;
  recommendedAction: string;
  expectedImpact: string;
  priority: 'High' | 'Medium';
}

export type KpiId =
  | 'revenue'
  | 'orders'
  | 'items'
  | 'aov'
  | 'peak-hour'
  | 'top-item';

