import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { useFetch } from '../hooks/useFetch'
import { api } from '../lib/api'
import { formatCurrency } from '../lib/formatters'
import Spinner from '../components/ui/Spinner'
import ChartTooltip from '../components/ui/ChartTooltip'
import type { CategoryRevenue, RegionRevenue } from '../types/api'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899']

export default function SalesPage() {
  const catState    = useFetch<CategoryRevenue[]>(() => api.sales.byCategory() as Promise<CategoryRevenue[]>)
  const regionState = useFetch<RegionRevenue[]>(() => api.sales.byRegion() as Promise<RegionRevenue[]>)

  const categories = catState.data ?? []
  const regions    = (regionState.data ?? []).slice(0, 12)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Sales Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Revenue breakdown by category and geography</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Category Donut */}
        <div className="card">
          <p className="card-title mb-4">Revenue by Category</p>
          {catState.loading ? (
            <Spinner className="h-72" />
          ) : (
            <ResponsiveContainer width="100%" height={290}>
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="45%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={3}
                >
                  {categories.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip formatter={v => formatCurrency(v, true)} />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span className="text-gray-400 text-xs">{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category table */}
        <div className="card">
          <p className="card-title mb-4">Category Breakdown</p>
          <div className="space-y-2">
            {catState.loading ? (
              <Spinner className="h-72" />
            ) : (
              categories.map((c, i) => {
                const total = categories.reduce((s, x) => s + x.revenue, 0)
                const pct   = total > 0 ? (c.revenue / total) * 100 : 0
                return (
                  <div key={c.category}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-gray-300">{c.category}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-gray-500 text-xs">{pct.toFixed(1)}%</span>
                        <span className="font-semibold text-white w-20 text-right">{formatCurrency(c.revenue, true)}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, background: COLORS[i % COLORS.length] }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Regional Bar Chart */}
      <div className="card">
        <p className="card-title mb-1">Revenue by State (Top 12)</p>
        <p className="text-lg font-semibold text-white mb-5">
          {formatCurrency(regions.reduce((s, r) => s + r.revenue, 0), true)} total
        </p>
        {regionState.loading ? (
          <Spinner className="h-64" />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={regions} margin={{ left: 0, right: 8, top: 4, bottom: 0 }} barSize={28}>
              <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="state" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                width={44}
              />
              <Tooltip content={<ChartTooltip formatter={v => formatCurrency(v)} />} cursor={{ fill: '#1f2937' }} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
