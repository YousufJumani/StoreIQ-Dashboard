import type {
  CategoryRevenue,
  ClvBucket,
  CustomerTypePoint,
  KpiSummary,
  OrderStatusBreakdown,
  RegionRevenue,
  RevenuePoint,
  TopCustomer,
  TopProduct,
  Transaction,
  TransactionsResponse,
} from '../types/api'

const MOCK_DELAY_MS = 180

function wait<T>(value: T, delay = MOCK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), delay))
}

const KPI_SUMMARY: KpiSummary = {
  revenue_mtd: 124350,
  revenue_prev_mtd: 108920,
  orders_mtd: 1864,
  orders_prev_mtd: 1705,
  aov: 66.71,
  aov_prev: 63.89,
  customers_total: 14872,
  customers_new_mtd: 612,
}

const REVENUE_SERIES: Record<string, RevenuePoint[]> = {
  '7d': [
    { date: 'Mar 12', revenue: 14200, orders: 214 },
    { date: 'Mar 13', revenue: 15110, orders: 229 },
    { date: 'Mar 14', revenue: 14780, orders: 220 },
    { date: 'Mar 15', revenue: 16830, orders: 251 },
    { date: 'Mar 16', revenue: 17140, orders: 258 },
    { date: 'Mar 17', revenue: 17690, orders: 263 },
    { date: 'Mar 18', revenue: 18600, orders: 279 },
  ],
  '30d': [
    { date: 'Feb 17', revenue: 10500, orders: 166 },
    { date: 'Feb 20', revenue: 11200, orders: 174 },
    { date: 'Feb 23', revenue: 11890, orders: 186 },
    { date: 'Feb 26', revenue: 12320, orders: 191 },
    { date: 'Mar 01', revenue: 12980, orders: 197 },
    { date: 'Mar 04', revenue: 13440, orders: 208 },
    { date: 'Mar 07', revenue: 14110, orders: 216 },
    { date: 'Mar 10', revenue: 14860, orders: 226 },
    { date: 'Mar 13', revenue: 15110, orders: 229 },
    { date: 'Mar 16', revenue: 17140, orders: 258 },
    { date: 'Mar 18', revenue: 18600, orders: 279 },
  ],
  '90d': [
    { date: 'Dec 20', revenue: 8200, orders: 133 },
    { date: 'Jan 02', revenue: 8800, orders: 141 },
    { date: 'Jan 15', revenue: 9100, orders: 149 },
    { date: 'Jan 28', revenue: 9500, orders: 153 },
    { date: 'Feb 10', revenue: 10220, orders: 162 },
    { date: 'Feb 23', revenue: 11890, orders: 186 },
    { date: 'Mar 07', revenue: 14110, orders: 216 },
    { date: 'Mar 18', revenue: 18600, orders: 279 },
  ],
  ytd: [
    { date: 'Jan', revenue: 98500, orders: 1451 },
    { date: 'Feb', revenue: 106940, orders: 1618 },
    { date: 'Mar', revenue: 124350, orders: 1864 },
  ],
}

const ORDER_STATUS: OrderStatusBreakdown[] = [
  { status: 'fulfilled', count: 1522, revenue: 102480 },
  { status: 'pending', count: 256, revenue: 16170 },
  { status: 'refunded', count: 86, revenue: 5700 },
]

const CATEGORY_REVENUE: CategoryRevenue[] = [
  { category: 'Skincare', revenue: 38240 },
  { category: 'Haircare', revenue: 28910 },
  { category: 'Supplements', revenue: 22110 },
  { category: 'Body Care', revenue: 18640 },
  { category: 'Accessories', revenue: 14160 },
]

const REGION_REVENUE: RegionRevenue[] = [
  { state: 'CA', revenue: 19420, orders: 287 },
  { state: 'TX', revenue: 16870, orders: 252 },
  { state: 'FL', revenue: 14110, orders: 211 },
  { state: 'NY', revenue: 13240, orders: 198 },
  { state: 'NJ', revenue: 9270, orders: 147 },
  { state: 'WA', revenue: 8540, orders: 131 },
  { state: 'IL', revenue: 8010, orders: 124 },
  { state: 'GA', revenue: 7820, orders: 118 },
  { state: 'VA', revenue: 7110, orders: 109 },
  { state: 'PA', revenue: 6820, orders: 104 },
  { state: 'OH', revenue: 6510, orders: 97 },
  { state: 'NC', revenue: 6230, orders: 94 },
]

const CUSTOMER_TYPES: CustomerTypePoint[] = [
  { month: 'Apr', new_customers: 340, returning_customers: 520 },
  { month: 'May', new_customers: 360, returning_customers: 548 },
  { month: 'Jun', new_customers: 390, returning_customers: 572 },
  { month: 'Jul', new_customers: 420, returning_customers: 596 },
  { month: 'Aug', new_customers: 438, returning_customers: 620 },
  { month: 'Sep', new_customers: 451, returning_customers: 644 },
  { month: 'Oct', new_customers: 474, returning_customers: 662 },
  { month: 'Nov', new_customers: 509, returning_customers: 706 },
  { month: 'Dec', new_customers: 541, returning_customers: 741 },
  { month: 'Jan', new_customers: 556, returning_customers: 769 },
  { month: 'Feb', new_customers: 589, returning_customers: 803 },
  { month: 'Mar', new_customers: 612, returning_customers: 838 },
]

const TOP_CUSTOMERS: TopCustomer[] = [
  { id: 1, name: 'Ava Thompson', email: 'ava.t@example.com', total_spent: 4930, orders: 17, last_order_date: '2026-03-17' },
  { id: 2, name: 'Liam Carter', email: 'liam.c@example.com', total_spent: 4675, orders: 15, last_order_date: '2026-03-16' },
  { id: 3, name: 'Noah Rivera', email: 'noah.r@example.com', total_spent: 4410, orders: 14, last_order_date: '2026-03-15' },
  { id: 4, name: 'Mia Bennett', email: 'mia.b@example.com', total_spent: 4188, orders: 13, last_order_date: '2026-03-14' },
  { id: 5, name: 'Ethan Walker', email: 'ethan.w@example.com', total_spent: 4020, orders: 13, last_order_date: '2026-03-13' },
  { id: 6, name: 'Olivia Cooper', email: 'olivia.c@example.com', total_spent: 3862, orders: 12, last_order_date: '2026-03-12' },
  { id: 7, name: 'Lucas Reed', email: 'lucas.r@example.com', total_spent: 3695, orders: 12, last_order_date: '2026-03-11' },
  { id: 8, name: 'Sophia Gray', email: 'sophia.g@example.com', total_spent: 3518, orders: 11, last_order_date: '2026-03-10' },
  { id: 9, name: 'James Diaz', email: 'james.d@example.com', total_spent: 3374, orders: 11, last_order_date: '2026-03-10' },
  { id: 10, name: 'Emma Brooks', email: 'emma.b@example.com', total_spent: 3228, orders: 10, last_order_date: '2026-03-09' },
]

const CLV_BUCKETS: ClvBucket[] = [
  { bucket: '$0-$50', count: 1620 },
  { bucket: '$51-$100', count: 1334 },
  { bucket: '$101-$250', count: 918 },
  { bucket: '$251-$500', count: 496 },
  { bucket: '$500+', count: 184 },
]

const TOP_PRODUCTS: TopProduct[] = [
  { id: 1, name: 'Glow Serum C+', category: 'Skincare', revenue: 12940, units_sold: 730, avg_price: 17.73 },
  { id: 2, name: 'Hydra Barrier Cream', category: 'Skincare', revenue: 11620, units_sold: 614, avg_price: 18.93 },
  { id: 3, name: 'Root Repair Shampoo', category: 'Haircare', revenue: 10180, units_sold: 689, avg_price: 14.77 },
  { id: 4, name: 'Collagen Boost Capsules', category: 'Supplements', revenue: 9620, units_sold: 402, avg_price: 23.93 },
  { id: 5, name: 'Vitamin C Cleanser', category: 'Skincare', revenue: 9010, units_sold: 552, avg_price: 16.32 },
  { id: 6, name: 'Scalp Detox Scrub', category: 'Haircare', revenue: 8440, units_sold: 390, avg_price: 21.64 },
  { id: 7, name: 'Body Renewal Lotion', category: 'Body Care', revenue: 7880, units_sold: 477, avg_price: 16.52 },
  { id: 8, name: 'Overnight Repair Mask', category: 'Skincare', revenue: 7460, units_sold: 344, avg_price: 21.69 },
  { id: 9, name: 'Travel Wellness Pack', category: 'Accessories', revenue: 6890, units_sold: 310, avg_price: 22.23 },
  { id: 10, name: 'Daily Protein Blend', category: 'Supplements', revenue: 6420, units_sold: 265, avg_price: 24.23 },
]

const PRODUCTS_FOR_TX = TOP_PRODUCTS.map((p) => p.name)
const STATES_FOR_TX = REGION_REVENUE.map((r) => r.state)

function buildTransactions(): Transaction[] {
  const rows: Transaction[] = []
  for (let i = 0; i < 72; i += 1) {
    const customer = TOP_CUSTOMERS[i % TOP_CUSTOMERS.length]
    const productName = PRODUCTS_FOR_TX[i % PRODUCTS_FOR_TX.length]
    const state = STATES_FOR_TX[i % STATES_FOR_TX.length]
    const status = i % 11 === 0 ? 'refunded' : i % 4 === 0 ? 'pending' : 'fulfilled'
    const month = ((i % 3) + 1).toString().padStart(2, '0')
    const day = ((i % 27) + 1).toString().padStart(2, '0')
    rows.push({
      id: i + 1,
      order_number: `ORD-${(10000 + i).toString()}`,
      customer_name: customer.name,
      customer_email: customer.email,
      product_name: productName,
      amount: Number((24 + (i % 9) * 7.5 + (i % 5) * 3.2).toFixed(2)),
      status,
      state,
      created_at: `2026-${month}-${day}T10:30:00.000Z`,
    })
  }
  return rows.reverse()
}

const TRANSACTIONS: Transaction[] = buildTransactions()

function getStringParam(params: Record<string, string | number> | undefined, key: string): string {
  if (!params || params[key] === undefined) return ''
  return String(params[key]).trim()
}

function getNumberParam(params: Record<string, string | number> | undefined, key: string, fallback: number): number {
  if (!params || params[key] === undefined) return fallback
  const n = Number(params[key])
  return Number.isFinite(n) && n > 0 ? n : fallback
}

export const api = {
  overview: {
    kpis: () => wait(KPI_SUMMARY),
    revenue: (period: string) => wait(REVENUE_SERIES[period] ?? REVENUE_SERIES['30d']),
    orderStatus: () => wait(ORDER_STATUS),
  },
  sales: {
    byCategory: () => wait(CATEGORY_REVENUE),
    byRegion: () => wait(REGION_REVENUE),
  },
  customers: {
    types: () => wait(CUSTOMER_TYPES),
    top: () => wait(TOP_CUSTOMERS),
    clv: () => wait(CLV_BUCKETS),
  },
  products: {
    top: () => wait(TOP_PRODUCTS),
  },
  transactions: {
    list: (params: Record<string, string | number>): Promise<TransactionsResponse> => {
      const page = getNumberParam(params, 'page', 1)
      const pageSize = getNumberParam(params, 'pageSize', 15)
      const search = getStringParam(params, 'search').toLowerCase()
      const status = getStringParam(params, 'status').toLowerCase()

      const filtered = TRANSACTIONS.filter((t) => {
        const statusOk = !status || t.status === status
        if (!statusOk) return false
        if (!search) return true
        const haystack = [t.order_number, t.customer_name, t.customer_email, t.product_name].join(' ').toLowerCase()
        return haystack.includes(search)
      })

      const total = filtered.length
      const start = (page - 1) * pageSize
      const data = filtered.slice(start, start + pageSize)

      return wait({ data, total, page, pageSize })
    },
  },
}
