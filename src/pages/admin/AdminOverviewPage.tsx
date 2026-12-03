import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  Clock,
  Package,
  QrCode,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react'
import type { Order } from '../../types'
import { useCatalog } from '../../context/CatalogContext'
import { useOrders } from '../../context/OrdersContext'
import { business } from '../../data/business'
import { formatBakeDate, formatCutoff, getOrderingWindow } from '../../lib/schedule'
import { formatDate, formatPHP } from '../../lib/utils'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { OrderTable } from '../../components/admin/OrderTable'
import { OrderDetailDialog } from '../../components/admin/OrderDetailDialog'
import { PaymentStatusBadge } from '../../components/shared/StatusBadge'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function AdminOverviewPage() {
  const { orders } = useOrders()
  const { products, categories } = useCatalog()
  const { bakeDate, cutoffDate } = getOrderingWindow()
  const [selectedReference, setSelectedReference] = useState<string | null>(null)
  const selectedOrder = orders.find((order) => order.reference === selectedReference) ?? null

  const sortedOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [orders],
  )

  const paidRevenue = orders
    .filter((order) => order.paymentStatus === 'paid')
    .reduce((sum, order) => sum + order.total, 0)
  const awaitingPayment = orders.filter(
    (order) => order.paymentStatus === 'pending_verification',
  )
  const openOrders = orders.filter(
    (order) => order.orderStatus !== 'completed' && order.orderStatus !== 'cancelled',
  )
  const availableProducts = products.filter((product) => product.available)
  const soldOutProducts = products.filter((product) => !product.available)
  const availablePercent = products.length
    ? Math.round((availableProducts.length / products.length) * 100)
    : 0

  const handleSelect = (order: Order) => {
    setSelectedReference(order.reference)
  }

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
            {greeting()}, Joyce.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cocoa-soft">
            Here’s what needs a look before the next bake. Everything here is demo data stored in
            this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <Link to="/admin/menu">
              <UtensilsCrossed className="h-4 w-4" />
              Manage menu
            </Link>
          </Button>
          <Button asChild>
            <Link to="/admin/orders">
              <ClipboardList className="h-4 w-4" />
              All orders
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-line bg-paper p-5">
          <div className="flex items-center justify-between">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
              Total orders
            </p>
            <ClipboardList className="h-4 w-4 text-cocoa-soft" />
          </div>
          <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
            {orders.length}
          </p>
          <p className="mt-1 text-xs text-cocoa-soft">{openOrders.length} still open</p>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-5">
          <div className="flex items-center justify-between">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
              Verified revenue
            </p>
            <Wallet className="h-4 w-4 text-cocoa-soft" />
          </div>
          <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
            {formatPHP(paidRevenue)}
          </p>
          <p className="mt-1 text-xs text-cocoa-soft">Only payments marked paid</p>
        </div>

        <button
          type="button"
          onClick={() => {
            const first = awaitingPayment[0]
            if (first) setSelectedReference(first.reference)
          }}
          className="rounded-2xl border border-warning/25 bg-warning/5 p-5 text-left transition hover:border-warning/45"
        >
          <div className="flex items-center justify-between">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-warning">
              Awaiting GCash check
            </p>
            <QrCode className="h-4 w-4 text-warning" />
          </div>
          <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
            {awaitingPayment.length}
          </p>
          <p className="mt-1 text-xs text-warning">
            {awaitingPayment.length ? 'Open the oldest to review' : 'All clear for now'}
          </p>
        </button>

        <div className="rounded-2xl border border-line bg-paper p-5">
          <div className="flex items-center justify-between">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
              Paid orders
            </p>
            <CircleDollarSign className="h-4 w-4 text-cocoa-soft" />
          </div>
          <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
            {orders.filter((order) => order.paymentStatus === 'paid').length}
          </p>
          <p className="mt-1 text-xs text-cocoa-soft">
            {orders.filter((order) => order.paymentStatus === 'unpaid').length} cash orders unpaid
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Needs attention</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                GCash payments to check
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-cocoa-soft">
                Open the order, compare the reference in your GCash app, then mark it paid or
                rejected.
              </p>
            </div>
            <Badge variant={awaitingPayment.length ? 'warning' : 'success'}>
              {awaitingPayment.length ? `${awaitingPayment.length} pending` : 'Nothing pending'}
            </Badge>
          </div>

          {awaitingPayment.length ? (
            <div className="mt-4 space-y-2">
              {awaitingPayment.slice(0, 4).map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => handleSelect(order)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-cream/50 px-4 py-3 text-left transition hover:border-cocoa/30"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{order.reference}</p>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="mt-1 truncate text-xs text-cocoa-soft">
                      {order.customer.fullName} · {order.gcashReference ?? 'No reference'} ·{' '}
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <span className="shrink-0 font-display text-lg font-semibold tabular-nums text-ink">
                    {formatPHP(order.total)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-success/5 p-4 text-sm text-success">
              <Sparkles className="h-4 w-4 shrink-0" />
              Every GCash order has been checked. Nice work.
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-line bg-cocoa p-5 text-paper sm:p-6">
          <div className="flex items-center gap-2 text-paper/55">
            <CalendarDays className="h-4 w-4" />
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em]">Next bake</p>
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight">
            {formatBakeDate(bakeDate)}
          </h2>
          <div className="mt-5 space-y-3 text-xs">
            <div className="flex items-start gap-2.5 rounded-xl bg-paper/10 p-3">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-butter" />
              <div>
                <p className="font-semibold text-paper">Orders close</p>
                <p className="mt-0.5 text-paper/60">{formatCutoff(cutoffDate)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-paper/10 p-3">
              <Package className="mt-0.5 h-3.5 w-3.5 shrink-0 text-butter" />
              <div>
                <p className="font-semibold text-paper">Pickup & delivery</p>
                <p className="mt-0.5 text-paper/60">{business.pickupSchedule}</p>
                <p className="text-paper/60">{business.deliverySchedule}</p>
              </div>
            </div>
          </div>
          <Link
            to="/admin/settings"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-butter transition hover:text-paper"
          >
            Review business details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Recent activity</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight">
                Latest orders
              </h2>
            </div>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cocoa hover:underline"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <OrderTable orders={sortedOrders.slice(0, 5)} onSelect={handleSelect} />
        </section>

        <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Menu pulse</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight">
                {availableProducts.length} of {products.length} available
              </h2>
            </div>
            <UtensilsCrossed className="h-5 w-5 text-cocoa-soft" />
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-shell">
            <div
              className="h-full rounded-full bg-cocoa transition-all"
              style={{ width: `${availablePercent}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-shell/60 p-3">
              <p className="font-display text-2xl font-semibold text-ink">{categories.length}</p>
              <p className="text-[0.62rem] uppercase tracking-[0.1em] text-cocoa-soft">Sections</p>
            </div>
            <div className="rounded-xl bg-shell/60 p-3">
              <p className="font-display text-2xl font-semibold text-ink">{soldOutProducts.length}</p>
              <p className="text-[0.62rem] uppercase tracking-[0.1em] text-cocoa-soft">Sold out</p>
            </div>
          </div>
          <Button asChild variant="secondary" className="mt-4 w-full">
            <Link to="/admin/menu">Edit the menu</Link>
          </Button>
          <p className="mt-3 text-[0.65rem] leading-relaxed text-cocoa-soft">
            Product changes apply to the storefront immediately. Existing orders keep their original
            item snapshots.
          </p>
        </section>
      </div>

      <OrderDetailDialog
        order={selectedOrder}
        onOpenChange={(open) => {
          if (!open) setSelectedReference(null)
        }}
      />
    </>
  )
}
