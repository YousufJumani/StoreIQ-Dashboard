// ─── KPI / Overview ──────────────────────────────────────────────────────────
export interface KpiSummary {
  revenue_mtd: number
  revenue_prev_mtd: number
  orders_mtd: number
  orders_prev_mtd: number
  aov: number
  aov_prev: number
  customers_total: number
  customers_new_mtd: number
}

export interface RevenuePoint {
  date: string
  revenue: number
  orders: number
}

// ─── Sales ───────────────────────────────────────────────────────────────────
export interface CategoryRevenue {
  category: string
  revenue: number
}

export interface RegionRevenue {
  state: string
  revenue: number
  orders: number
}

// ─── Customers ───────────────────────────────────────────────────────────────
export interface CustomerTypePoint {
  month: string
  new_customers: number
  returning_customers: number
}

export interface TopCustomer {
  id: number
  name: string
  email: string
  total_spent: number
  orders: number
  last_order_date: string
}

export interface ClvBucket {
  bucket: string
  count: number
}

// ─── Products ────────────────────────────────────────────────────────────────
export interface TopProduct {
  id: number
  name: string
  category: string
  revenue: number
  units_sold: number
  avg_price: number
}

// ─── Transactions ────────────────────────────────────────────────────────────
export interface Transaction {
  id: number
  order_number: string
  customer_name: string
  customer_email: string
  product_name: string
  amount: number
  status: 'fulfilled' | 'pending' | 'refunded'
  state: string
  created_at: string
}

export interface TransactionsResponse {
  data: Transaction[]
  total: number
  page: number
  pageSize: number
}

export interface OrderStatusBreakdown {
  status: string
  count: number
  revenue: number
}
