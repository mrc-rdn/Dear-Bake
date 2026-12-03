import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, LogOut, PackageSearch, ShoppingBag } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrdersContext'
import { formatDate, formatPHP, initials } from '../lib/utils'
import { Button } from '../components/ui/button'
import { EmptyState } from '../components/shared/EmptyState'
import { OrderStatusBadge, PaymentStatusBadge } from '../components/shared/StatusBadge'

export function AccountPage() {
  const { currentUser, logout } = useAuth()
  const { findOrdersForUser } = useOrders()
  const navigate = useNavigate()
  const orders = currentUser ? findOrdersForUser(currentUser.id) : []

  if (!currentUser) return null

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-8xl px-4 pb-10 pt-12 sm:px-6 lg:px-10 lg:pb-14 lg:pt-16">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Your account</p>
              <h1 className="mt-3 font-display text-5xl font-semibold leading-none tracking-[-0.05em] sm:text-6xl">
                Hello, {currentUser.name.split(' ')[0]}.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-cocoa-soft">
                Your orders, tracking, and the details Joyce needs to bake for you.
              </p>
            </div>
            <Button type="button" variant="secondary" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="mx-auto grid max-w-8xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.68fr_1.32fr] lg:items-start lg:gap-12 lg:px-10">
          <div className="space-y-5">
            <div className="rounded-3xl border border-line bg-paper p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blush font-display text-xl font-semibold text-cocoa">
                {initials(currentUser.name)}
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">
                {currentUser.name}
              </h2>
              <p className="text-sm text-cocoa-soft">{currentUser.email}</p>
              <p className="text-sm text-cocoa-soft">{currentUser.phone}</p>
              <div className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-cocoa-soft">
                <div className="flex justify-between gap-4">
                  <span>Account type</span>
                  <span className="font-semibold capitalize text-cocoa">{currentUser.role}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Member since</span>
                  <span className="font-semibold text-cocoa">{formatDate(currentUser.createdAt)}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-blue-soft/45 p-4 text-xs leading-relaxed text-cocoa-soft">
              This is a demo account. Profile editing, saved addresses, and real authentication will
              come with the backend integration.
            </div>

            {currentUser.role === 'admin' ? (
              <Button asChild variant="secondary" className="w-full">
                <Link to="/admin">Open owner studio</Link>
              </Button>
            ) : null}
          </div>

          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Order history</p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                  Your bakes.
                </h2>
              </div>
              <Button asChild variant="secondary" size="sm">
                <Link to="/menu">
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Order again
                </Link>
              </Button>
            </div>

            {orders.length > 0 ? (
              <div className="mt-6 space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-line bg-paper p-4 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <p className="font-display text-xl font-semibold tracking-tight">
                          {order.reference}
                        </p>
                        <p className="mt-1 text-xs text-cocoa-soft">
                          {formatDate(order.createdAt)} · {order.customer.preferredSlot}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <OrderStatusBadge status={order.orderStatus} />
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <p className="font-display text-2xl font-semibold text-ink">
                          {formatPHP(order.total)}
                        </p>
                        <Link
                          to={`/track?ref=${order.reference}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cocoa hover:underline"
                        >
                          Track order
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6">
                <EmptyState
                  icon={PackageSearch}
                  title="No orders yet"
                  description="When you place a pre-order while signed in, it will appear here with its payment and bake status."
                  action={
                    <Button asChild>
                      <Link to="/menu">See this week’s menu</Link>
                    </Button>
                  }
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
