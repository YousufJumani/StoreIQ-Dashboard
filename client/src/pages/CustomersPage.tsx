import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { useFetch } from '../hooks/useFetch'
import { api } from '../lib/api'
import { formatCurrency, formatDate } from '../lib/formatters'
import Spinner from '../components/ui/Spinner'
import ChartTooltip from '../components/ui/ChartTooltip'
import type { CustomerTypePoint, TopCustomer, ClvBucket } from '../types/api'

export default function CustomersPage() {
  const typesState = useFetch<CustomerTypePoint[]>(() => api.customers.types() as Promise<CustomerTypePoint[]>)
  const topState   = useFetch<TopCustomer[]>(() => api.customers.top() as Promise<TopCustomer[]>)
  const clvState   = useFetch<ClvBucket[]>(() => api.customers.clv() as Promise<ClvBucket[]>)

  const types = typesState.data ?? []
  const top   = topState.data ?? []
  const clv   = clvState.data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Customers</h1>
        <p className="text-gray-500 text-sm mt-0.5">Acquisition, retention, and lifetime value</p>
      </div>

      {/* New vs Returning stacked bar */}
      <div className="card">
        <p className="card-title mb-1">New vs Returning Customers</p>
        <p className="text-sm text-gray-500 mb-5">Monthly breakdown over the last 12 months</p>
        {typesState.loading ? (
          <Spinner className="h-56" />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={types} margin={{ left: 0, right: 8, top: 4, bottom: 0 }} barSize={24}>
              <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: '#1f2937' }} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(v) => <span className="text-gray-400 text-xs capitalize">{v.replace('_', ' ')}</span>}
              />
              <Bar dataKey="new_customers"       name="new_customers"       stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
              <Bar dataKey="returning_customers" name="returning_customers" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* CLV Histogram */}
        <div className="card">
          <p className="card-title mb-4">Customer Lifetime Value Distribution</p>
          {clvState.loading ? (
            <Spinner className="h-52" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={clv} margin={{ left: 0, right: 8, top: 4, bottom: 0 }} barSize={32}>
                <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#1f2937' }} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Quick stats */}
        <div className="card flex flex-col justify-between">
          <p className="card-title mb-4">CLV Insights</p>
          {clvState.loading ? (
            <Spinner className="flex-1" />
          ) : (
            <div className="space-y-3 flex-1">
              {clv.map((b) => (
                <div key={b.bucket} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                  <span className="text-sm text-gray-300">{b.bucket}</span>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-violet-500 rounded-full"
                        style={{ width: `${Math.min((b.count / Math.max(...clv.map(x => x.count))) * 100, 100)}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-white w-10 text-right">{b.count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Customers Table */}
      <div className="card">
        <p className="card-title mb-4">Top 10 Customers by Revenue</p>
        {topState.loading ? (
          <Spinner className="h-52" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-left">
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">#</th>
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Total Spent</th>
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Orders</th>
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Last Order</th>
                </tr>
              </thead>
              <tbody>
                {top.map((c, i) => (
                  <tr key={c.id} className="border-b border-gray-800/60 last:border-0 hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 text-gray-600">{i + 1}</td>
                    <td className="py-3">
                      <div>
                        <p className="text-gray-100 font-medium">{c.name}</p>
                        <p className="text-gray-500 text-xs">{c.email}</p>
                      </div>
                    </td>
                    <td className="py-3 text-right font-semibold text-white">{formatCurrency(c.total_spent, true)}</td>
                    <td className="py-3 text-right text-gray-400">{c.orders}</td>
                    <td className="py-3 text-right text-gray-400 text-xs">{formatDate(c.last_order_date)}</td>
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
