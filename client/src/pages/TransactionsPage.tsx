import { useState, useCallback } from 'react'
import { Search, Download, ChevronLeft, ChevronRight } from 'lucide-react'
import { useFetch } from '../hooks/useFetch'
import { api } from '../lib/api'
import { formatCurrency, formatDate } from '../lib/formatters'
import Spinner from '../components/ui/Spinner'
import type { TransactionsResponse } from '../types/api'

const PAGE_SIZE = 15

const STATUS_BADGE: Record<string, string> = {
  fulfilled: 'badge-green',
  pending:   'badge-yellow',
  refunded:  'badge-red',
}

export default function TransactionsPage() {
  const [page, setPage]       = useState(1)
  const [search, setSearch]   = useState('')
  const [status, setStatus]   = useState('')

  const fetcher = useCallback(
    () => api.transactions.list({ page, pageSize: PAGE_SIZE, search, status }) as Promise<TransactionsResponse>,
    [page, search, status],
  )
  const { data, loading } = useFetch<TransactionsResponse>(fetcher, [page, search, status])

  const rows     = data?.data ?? []
  const total    = data?.total ?? 0
  const pages    = Math.max(1, Math.ceil(total / PAGE_SIZE))

  function handleSearch(v: string) { setSearch(v); setPage(1) }
  function handleStatus(v: string) { setStatus(v); setPage(1) }

  function exportCsv() {
    if (!rows.length) return
    const headers = ['Order', 'Customer', 'Email', 'Product', 'Amount', 'Status', 'State', 'Date']
    const lines   = rows.map(r => [
      r.order_number, r.customer_name, r.customer_email, r.product_name,
      r.amount, r.status, r.state, r.created_at,
    ].join(','))
    const blob    = new Blob([[headers.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const url     = URL.createObjectURL(blob)
    const a       = document.createElement('a'); a.href = url; a.download = 'transactions.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <p className="text-gray-500 text-sm mt-0.5">{total.toLocaleString()} total orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search customer, order…"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-brand-600"
          />
        </div>
        <select
          value={status}
          onChange={e => handleStatus(e.target.value)}
          className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm text-gray-100 focus:outline-none focus:border-brand-600 cursor-pointer"
        >
          <option value="">All statuses</option>
          <option value="fulfilled">Fulfilled</option>
          <option value="pending">Pending</option>
          <option value="refunded">Refunded</option>
        </select>
        <button onClick={exportCsv} className="btn-ghost flex items-center gap-2 border border-gray-700 rounded-xl px-4 py-2">
          <Download size={15} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-800/40">
                {['Order', 'Customer', 'Product', 'Amount', 'Status', 'State', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7}><Spinner className="py-12" /></td></tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-600">No transactions found</td>
                </tr>
              ) : (
                rows.map(r => (
                  <tr key={r.id} className="border-b border-gray-800/60 last:border-0 hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-400">{r.order_number}</td>
                    <td className="px-4 py-3">
                      <p className="text-gray-100 font-medium">{r.customer_name}</p>
                      <p className="text-gray-500 text-xs">{r.customer_email}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-300 max-w-[180px] truncate">{r.product_name}</td>
                    <td className="px-4 py-3 font-semibold text-white">{formatCurrency(r.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${STATUS_BADGE[r.status] ?? ''} capitalize`}>{r.status}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{r.state}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">{formatDate(r.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
          <p className="text-xs text-gray-500">
            Page {page} of {pages} · {total.toLocaleString()} results
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="p-1.5 rounded-lg hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: Math.min(5, pages) }, (_, i) => {
              const n = Math.max(1, Math.min(page - 2, pages - 4)) + i
              return (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${
                    n === page ? 'bg-brand-600 text-white' : 'text-gray-400 hover:bg-gray-800'
                  }`}
                >
                  {n}
                </button>
              )
            })}
            <button
              disabled={page >= pages}
              onClick={() => setPage(p => p + 1)}
              className="p-1.5 rounded-lg hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
