import clsx from 'clsx'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { formatPercent, pctChange } from '../../lib/formatters'

interface KpiCardProps {
  title: string
  value: string
  current: number
  previous: number
  subtitle?: string
  icon?: React.ReactNode
}

export default function KpiCard({ title, value, current, previous, subtitle, icon }: KpiCardProps) {
  const pct = pctChange(current, previous)
  const positive = pct >= 0
  const neutral = Math.abs(pct) < 0.1

  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="card-title">{title}</span>
        {icon && <div className="text-gray-600">{icon}</div>}
      </div>
      <div>
        <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className={clsx(
        'flex items-center gap-1 text-xs font-medium',
        neutral ? 'text-gray-500' : positive ? 'text-emerald-400' : 'text-red-400',
      )}>
        {neutral ? <Minus size={13} /> : positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
        <span>{formatPercent(pct)} vs prior period</span>
      </div>
    </div>
  )
}
