const RAW_BASE = import.meta.env.VITE_API_BASE_URL || '/api'
const BASE = RAW_BASE.endsWith('/') ? RAW_BASE.slice(0, -1) : RAW_BASE

async function get<T>(path: string, params?: Record<string, string | number>): Promise<T> {
  const url = new URL(`${BASE}${path}`, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)))
  }
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`)
  return res.json() as Promise<T>
}

export const api = {
  overview: {
    kpis: () => get('/overview/kpis'),
    revenue: (period: string) => get('/overview/revenue', { period }),
    orderStatus: () => get('/overview/order-status'),
  },
  sales: {
    byCategory: () => get('/sales/by-category'),
    byRegion: () => get('/sales/by-region'),
  },
  customers: {
    types: () => get('/customers/types'),
    top: () => get('/customers/top'),
    clv: () => get('/customers/clv'),
  },
  products: {
    top: () => get('/products/top'),
  },
  transactions: {
    list: (params: Record<string, string | number>) => get('/transactions', params),
  },
}
