import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Settings2,
  ShieldCheck,
  Store,
  UtensilsCrossed,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useOrders } from '../../context/OrdersContext'
import { cn, initials } from '../../lib/utils'
import { Logo } from '../shared/Logo'

const navigation = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
  { label: 'Menu', to: '/admin/menu', icon: UtensilsCrossed },
  { label: 'Settings', to: '/admin/settings', icon: Settings2 },
]

function NavigationLinks({
  compact = false,
  onNavigate,
}: {
  compact?: boolean
  onNavigate?: () => void
}) {
  const { orders } = useOrders()
  const awaitingPayment = orders.filter(
    (order) => order.paymentStatus === 'pending_verification',
  ).length

  return (
    <>
      {navigation.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-xl text-sm font-medium transition',
              compact ? 'px-3 py-2.5' : 'px-3.5 py-2.5',
              isActive
                ? compact
                  ? 'bg-cocoa text-paper'
                  : 'bg-paper text-ink shadow-soft'
                : 'text-paper/60 hover:bg-paper/10 hover:text-paper',
            )
          }
        >
          <item.icon className="h-4 w-4 shrink-0" />
          <span className="flex-1">{item.label}</span>
          {item.to === '/admin/orders' && awaitingPayment > 0 ? (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-butter px-1.5 text-[0.6rem] font-bold text-ink">
              {awaitingPayment}
            </span>
          ) : null}
        </NavLink>
      ))}
    </>
  )
}

export function AdminLayout() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (!currentUser || currentUser.role !== 'admin') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  const today = new Intl.DateTimeFormat('en-PH', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-shell/30">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-ink px-4 py-6 lg:flex">
        <div className="px-2">
          <Logo tone="light" />
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-paper/15 px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-paper/55">
            <ShieldCheck className="h-3 w-3" />
            Owner studio
          </span>
        </div>

        <nav className="mt-8 flex flex-col gap-1" aria-label="Owner navigation">
          <NavigationLinks />
        </nav>

        <div className="mt-auto space-y-3">
          <div className="rounded-2xl border border-paper/10 bg-paper/5 p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-[0.62rem] font-bold text-cocoa">
                {initials(currentUser.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-paper">{currentUser.name}</p>
                <p className="truncate text-[0.62rem] text-paper/45">{currentUser.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[0.68rem] font-medium text-paper/55 transition hover:bg-paper/10 hover:text-paper"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-paper/50 transition hover:bg-paper/10 hover:text-paper"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to the bakery
          </Link>
          <p className="px-3 text-[0.58rem] leading-relaxed text-paper/30">
            Demo mode. Data lives in this browser only.
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <Logo compact />
            </div>
            <div className="hidden items-center gap-2 text-xs text-cocoa-soft lg:flex">
              <CalendarDays className="h-3.5 w-3.5" />
              {today}
              <span className="mx-1 h-1 w-1 rounded-full bg-cocoa-soft/40" />
              <span className="font-medium text-cocoa">Owner studio</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden rounded-full border border-line bg-paper px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-cocoa-soft sm:inline-flex">
                Demo data
              </span>
              <Link
                to="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-paper px-3 text-xs font-semibold text-ink transition hover:border-cocoa/40 hover:bg-shell"
              >
                <Store className="h-3.5 w-3.5" />
                View shop
              </Link>
            </div>
          </div>

          <div className="no-scrollbar flex gap-1 overflow-x-auto border-t border-line/70 px-3 py-2 lg:hidden">
            <nav className="flex min-w-max gap-1" aria-label="Owner navigation">
              <NavigationLinks compact />
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[90rem] px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
