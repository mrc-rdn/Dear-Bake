import { useMemo, useState } from 'react'
import { ClipboardList, Filter, QrCode, Search, X } from 'lucide-react'
import type { FulfillmentMethod, Order, OrderStatus, PaymentStatus } from '../../types'
import { useOrders } from '../../context/OrdersContext'
import { formatPHP } from '../../lib/utils'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/ui/select'
import { Badge } from '../../components/ui/badge'
import { OrderTable } from '../../components/admin/OrderTable'
import { OrderDetailDialog } from '../../components/admin/OrderDetailDialog'

type StatusFilter = OrderStatus | 'all'
type PaymentFilter = PaymentStatus | 'all'
type FulfillmentFilter = FulfillmentMethod | 'all'

const statusOptions: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const paymentOptions: Array<{ value: PaymentFilter; label: string }> = [
  { value: 'all', label: 'All payments' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'pending_verification', label: 'Pending verification' },
  { value: 'paid', label: 'Paid' },
  { value: 'rejected', label: 'Rejected' },
]

const fulfillmentOptions: Array<{ value: FulfillmentFilter; label: string }> = [
  { value: 'all', label: 'Pickup & delivery' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'delivery', label: 'Delivery' },
]

export function AdminOrdersPage() {
  const { orders } = useOrders()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [payment, setPayment] = useState<PaymentFilter>('all')
  const [fulfillment, setFulfillment] = useState<FulfillmentFilter>('all')
  const [selectedReference, setSelectedReference] = useState<string | null>(null)
  const selectedOrder = orders.find((order) => order.reference === selectedReference) ?? null

  const filteredOrders = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return [...orders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((order) => {
        const matchesQuery =
          !normalized ||
          order.reference.toLowerCase().includes(normalized) ||
          order.customer.fullName.toLowerCase().includes(normalized) ||
          order.customer.phone.toLowerCase().includes(normalized) ||
          order.customer.email.toLowerCase().includes(normalized) ||
          (order.gcashReference ?? '').toLowerCase().includes(normalized)
        const matchesStatus = status === 'all' || order.orderStatus === status
        const matchesPayment = payment === 'all' || order.paymentStatus === payment
        const matchesFulfillment =
          fulfillment === 'all' || order.customer.fulfillment === fulfillment
        return matchesQuery && matchesStatus && matchesPayment && matchesFulfillment
      })
  }, [fulfillment, orders, payment, query, status])

  const filteredValue = filteredOrders.reduce((sum, order) => sum + order.total, 0)
  const awaitingPayment = filteredOrders.filter(
    (order) => order.paymentStatus === 'pending_verification',
  ).length
  const hasFilters =
    query.trim() !== '' || status !== 'all' || payment !== 'all' || fulfillment !== 'all'

  const clearFilters = () => {
    setQuery('')
    setStatus('all')
    setPayment('all')
    setFulfillment('all')
  }

  const handleSelect = (order: Order) => {
    setSelectedReference(order.reference)
  }

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Orders</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
            Every box, in order.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cocoa-soft">
            Search by reference, name, phone, or GCash reference. Open an order to update its payment
            or bake status by hand.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">
            <ClipboardList className="h-3 w-3" />
            {orders.length} total
          </Badge>
          <Badge variant={awaitingPayment ? 'warning' : 'success'}>
            <QrCode className="h-3 w-3" />
            {awaitingPayment} to verify
          </Badge>
        </div>
      </div>

      <div className="mt-7 rounded-3xl border border-line bg-paper p-4 sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search orders, customers, phone, or GCash reference"
              className="pl-10 pr-10"
              aria-label="Search orders"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-cocoa-soft transition hover:bg-shell hover:text-ink"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="grid gap-2 sm:grid-cols-3 xl:w-[38rem]">
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
              aria-label="Filter by order status"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              value={payment}
              onChange={(event) => setPayment(event.target.value as PaymentFilter)}
              aria-label="Filter by payment status"
            >
              {paymentOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              value={fulfillment}
              onChange={(event) => setFulfillment(event.target.value as FulfillmentFilter)}
              aria-label="Filter by handover method"
            >
              {fulfillmentOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 text-xs text-cocoa-soft">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5" />
            Showing <strong className="font-semibold text-cocoa">{filteredOrders.length}</strong> of{' '}
            {orders.length}
          </span>
          <span>
            Filtered value:{' '}
            <strong className="font-semibold text-cocoa">{formatPHP(filteredValue)}</strong>
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto font-semibold text-cocoa hover:underline"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-5">
        <OrderTable
          orders={filteredOrders}
          onSelect={handleSelect}
          emptyMessage="No orders match this search. Clear the filters or try a different reference."
        />
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-blue-soft/45 p-4 text-xs leading-relaxed text-cocoa-soft">
        <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
        <p>
          GCash payments are never marked paid automatically. Verify the reference in your GCash app
          first, then update the order. Cash orders stay unpaid until handover.
        </p>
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
