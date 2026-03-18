import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { useFetch } from '../hooks/useFetch'
import { api } from '../lib/api'
import { formatCurrency, formatNumber } from '../lib/formatters'
import Spinner from '../components/ui/Spinner'
import ChartTooltip from '../components/ui/ChartTooltip'
import type { TopProduct } from '../types/api'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899', '#6366f1', '#14b8a6']

export default function ProductsPage() {
  const { data, loading } = useFetch<TopProduct[]>(() => api.products.top() as Promise<TopProduct[]>)
  const products = data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Products</h1>
        <p className="text-gray-500 text-sm mt-0.5">Top performers by revenue</p>
      </div>

      {/* Horizontal Bar Chart */}
      <div className="card">
        <p className="card-title mb-5">Top 10 Products by Revenue</p>
        {loading ? (
          <Spinner className="h-72" />
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              layout="vertical"
              data={products}
              margin={{ left: 140, right: 40, top: 4, bottom: 4 }}
              barSize={18}
            >
              <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: '#d1d5db', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={135}
              />
              <Tooltip content={<ChartTooltip formatter={v => formatCurrency(v)} />} cursor={{ fill: '#1f2937' }} />
              <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                {products.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Products table */}
      <div className="card">
        <p className="card-title mb-4">Product Details</p>
        {loading ? (
          <Spinner className="h-52" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-left">
                  {['Rank', 'Product', 'Category', 'Revenue', 'Units Sold', 'Avg Price'].map(h => (
                    <th key={h} className="pb-3 text-xs font-semibold text-gray-500 uppercase tracking-wide first:pr-4 last:text-right">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p.id} className="border-b border-gray-800/60 last:border-0 hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 text-gray-600 pr-4">{i + 1}</td>
                    <td className="py-3 text-gray-100 font-medium">{p.name}</td>
                    <td className="py-3">
                      <span className="badge badge-blue">{p.category}</span>
                    </td>
                    <td className="py-3 font-semibold text-white">{formatCurrency(p.revenue, true)}</td>
                    <td className="py-3 text-gray-400">{formatNumber(p.units_sold)}</td>
                    <td className="py-3 text-gray-400 text-right">{formatCurrency(p.avg_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
