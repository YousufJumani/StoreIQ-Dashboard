import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  Package,
  Receipt,
  Zap,
} from 'lucide-react'
import clsx from 'clsx'

const nav = [
  { to: '/overview',     label: 'Overview',      icon: LayoutDashboard },
  { to: '/sales',        label: 'Sales',          icon: TrendingUp },
  { to: '/customers',    label: 'Customers',      icon: Users },
  { to: '/products',     label: 'Products',       icon: Package },
  { to: '/transactions', label: 'Transactions',   icon: Receipt },
]

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 flex flex-col bg-gray-900 border-r border-gray-800">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-gray-800">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-bold text-white tracking-tight text-lg">StoreIQ</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-600/20 text-brand-400'
                    : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800',
                )
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-800 text-xs text-gray-600">
          Sample data · Stripe-ready
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="shrink-0 h-14 flex items-center justify-between px-6 border-b border-gray-800 bg-gray-950">
          <p className="text-sm text-gray-500">
            Last updated: <span className="text-gray-300">March 5, 2026</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="badge badge-green">● Live (demo)</span>
            <div className="w-8 h-8 rounded-full bg-brand-700 flex items-center justify-center text-xs font-bold text-white">
              AD
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
