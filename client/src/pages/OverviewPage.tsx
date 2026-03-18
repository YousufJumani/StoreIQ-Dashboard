import { useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { DollarSign, ShoppingCart, Users, BarChart2 } from 'lucide-react'
import { useFetch } from '../hooks/useFetch'
import { api } from '../lib/api'
import { formatCurrency, formatNumber } from '../lib/formatters'
import KpiCard from '../components/ui/KpiCard'
import Spinner from '../components/ui/Spinner'
import ChartTooltip from '../components/ui/ChartTooltip'
import type { KpiSummary, RevenuePoint, OrderStatusBreakdown } from '../types/api'

const PERIODS = ['7d', '30d', '90d', 'ytd'] as const
type Period = typeof PERIODS[number]

const STATUS_COLORS: Record<string, string> = {
  fulfilled: '#10b981',
  pending:   '#f59e0b',
  refunded:  '#ef4444',
}

export default function OverviewPage() {
  const [period, setPeriod] = useState<Period>('30d')

  const kpisState   = useFetch<KpiSummary>(() => api.overview.kpis() as Promise<KpiSummary>)
  const revenueState = useFetch<RevenuePoint[]>(() => api.overview.revenue(period) as Promise<RevenuePoint[]>, [period])
  const statusState  = useFetch<OrderStatusBreakdown[]>(() => api.overview.orderStatus() as Promise<OrderStatusBreakdown[]>)

  const kpis = kpisState.data
  const revenue = revenueState.data ?? []
  const statuses = statusState.data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Overview</h1>
        <p className="text-gray-500 text-sm mt-0.5">Your store at a glance</p>
      </div>

      {/* KPI Cards */}
      {kpisState.loading ? (
        <Spinner className="py-10" />
      ) : kpis ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            title="Revenue MTD"
            value={formatCurrency(kpis.revenue_mtd, true)}
            current={kpis.revenue_mtd}
            previous={kpis.revenue_prev_mtd}
            subtitle="Month to date"
            icon={<DollarSign size={18} />}
          />
          <KpiCard
            title="Orders MTD"
            value={formatNumber(kpis.orders_mtd)}
            current={kpis.orders_mtd}
            previous={kpis.orders_prev_mtd}
            subtitle="Month to date"
            icon={<ShoppingCart size={18} />}
          />
          <KpiCard
            title="Avg Order Value"
            value={formatCurrency(kpis.aov)}
            current={kpis.aov}
            previous={kpis.aov_prev}
            subtitle="Per transaction"
            icon={<BarChart2 size={18} />}
          />
          <KpiCard
            title="Total Customers"
            value={formatNumber(kpis.customers_total)}
            current={kpis.customers_total}
            previous={kpis.customers_total - kpis.customers_new_mtd}
            subtitle={`+${kpis.customers_new_mtd} new this month`}
            icon={<Users size={18} />}
          />
        </div>
      ) : null}

      {/* Revenue Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="card-title">Revenue Over Time</p>
            <p className="text-lg font-semibold text-white">
              {formatCurrency(revenue.reduce((s, r) => s + r.revenue, 0), true)}
            </p>
          </div>
          <div className="flex gap-1">
            {PERIODS.map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  period === p ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        {revenueState.loading ? (
          <Spinner className="h-56" />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={revenue} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                width={44}
              />
              <Tooltip
                content={<ChartTooltip formatter={v => formatCurrency(v)} />}
                cursor={{ stroke: '#374151', strokeWidth: 1 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#revGrad)"
                dot={false}
                activeDot={{ r: 4, fill: '#3b82f6' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Order Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <p className="card-title mb-4">Order Status Breakdown</p>
          {statusState.loading ? (
            <Spinner className="h-52" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={statuses}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {statuses.map((s) => (
                    <Cell key={s.status} fill={STATUS_COLORS[s.status] ?? '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span className="text-gray-400 text-xs capitalize">{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status table */}
        <div className="card">
          <p className="card-title mb-4">Status Summary</p>
          <div className="space-y-3">
            {statuses.map((s) => (
              <div key={s.status} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: STATUS_COLORS[s.status] ?? '#6b7280' }}
                  />
                  <span className="text-sm capitalize text-gray-300">{s.status}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">{formatCurrency(s.revenue, true)}</p>
                  <p className="text-xs text-gray-500">{formatNumber(s.count)} orders</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
