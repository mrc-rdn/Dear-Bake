import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Banknote,
  Check,
  CircleDashed,
  Clock,
  MapPin,
  PackageCheck,
  QrCode,
  Search,
  Truck,
} from 'lucide-react'
import type { Order, OrderStatus } from '../types'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrdersContext'
import { business } from '../data/business'
import { formatDate, formatDateTime, formatPHP, lastFour } from '../lib/utils'
import { Button } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { OrderSummary } from '../components/shared/OrderSummary'
import { PaymentStatusBadge, OrderStatusBadge, orderLabels } from '../components/shared/StatusBadge'
import { cn } from '../lib/utils'

const orderSteps: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'completed']

const statusCopy: Record<OrderStatus, string> = {
  pending: 'Joyce has received the order and is reviewing the details.',
  confirmed: 'Your order is confirmed for the next bake.',
  preparing: 'Your bake is in the queue and being made.',
  ready: 'Your order is packed and ready for pickup or delivery.',
  completed: 'Your order has been handed over. Thank you, Dearie.',
  cancelled: 'This order was cancelled. Message Joyce if you need help.',
}

function OrderTracker({ order }: { order: Order }) {
  const currentIndex = orderSteps.indexOf(order.orderStatus)
  const isCancelled = order.orderStatus === 'cancelled'

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-line bg-paper p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="eyebrow">Order {order.reference}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
              {statusCopy[order.orderStatus]}
            </h2>
            <p className="mt-2 text-xs text-cocoa-soft">
              Placed {formatDateTime(order.createdAt)} · Last updated {formatDateTime(order.updatedAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={order.orderStatus} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="mt-8">
          {isCancelled ? (
            <div className="rounded-2xl border border-danger/20 bg-danger/5 p-4 text-sm text-danger">
              This order was cancelled. If you already paid, message Joyce so she can sort it out.
            </div>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-5">
              {orderSteps.map((step, index) => {
                const reached = index <= currentIndex
                const event = order.statusHistory.find((item) => item.status === step)
                return (
                  <li key={step} className="relative">
                    <div className="flex items-center gap-2 sm:block">
                      <span
                        className={cn(
                          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[0.6rem] font-bold',
                          reached
                            ? 'border-cocoa bg-cocoa text-paper'
                            : 'border-line bg-paper text-cocoa-soft',
                        )}
                      >
                        {reached ? <Check className="h-3.5 w-3.5" /> : index + 1}
                      </span>
                      <div className="sm:mt-3">
                        <p
                          className={cn(
                            'text-xs font-semibold',
                            reached ? 'text-ink' : 'text-cocoa-soft/60',
                          )}
                        >
                          {orderLabels[step]}
                        </p>
                        <p className="mt-0.5 text-[0.62rem] leading-relaxed text-cocoa-soft">
                          {event ? formatDate(event.at) : 'Waiting'}
                        </p>
                      </div>
                    </div>
                    {index < orderSteps.length - 1 ? (
                      <span
                        className={cn(
                          'absolute left-3.5 top-7 hidden h-[calc(100%+0.75rem)] w-px sm:left-3.5 sm:block',
                          reached ? 'bg-cocoa/30' : 'bg-line',
                        )}
                      />
                    ) : null}
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-paper p-5">
          <div className="flex items-center gap-2">
            <QrCode className="h-4 w-4 text-cocoa" />
            <h3 className="font-display text-xl font-semibold">Payment</h3>
          </div>
          <div className="mt-3">
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-cocoa-soft">
            {order.paymentMethod === 'gcash' ? (
              order.paymentStatus === 'paid' ? (
                'Joyce has verified your GCash payment. You’re all set.'
              ) : order.paymentStatus === 'pending_verification' ? (
                'Your GCash payment is waiting for manual verification. Sending the order is not proof of payment.'
              ) : order.paymentStatus === 'rejected' ? (
                'The payment could not be verified. Message Joyce with your GCash reference so she can check again.'
              ) : (
                'This order is marked unpaid. If you paid by GCash, send the reference to Joyce.'
              )
            ) : order.paymentStatus === 'paid' ? (
              'Cash payment has been recorded. Thank you.'
            ) : (
              `Pay ${formatPHP(order.total)} in cash at handover.`
            )}
          </p>
          {order.paymentMethod === 'gcash' ? (
            <div className="mt-3 rounded-xl bg-shell/60 p-3 text-xs text-cocoa-soft">
              Reference on file:{' '}
              <span className="font-mono font-semibold text-ink">
                {order.gcashReference ?? 'Not provided'}
              </span>
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-blue-soft/55 p-3 text-xs text-cocoa-soft">
              <Banknote className="h-3.5 w-3.5" />
              Cash at handover
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-line bg-paper p-5">
          <div className="flex items-center gap-2">
            {order.customer.fulfillment === 'pickup' ? (
              <MapPin className="h-4 w-4 text-cocoa" />
            ) : (
              <Truck className="h-4 w-4 text-cocoa" />
            )}
            <h3 className="font-display text-xl font-semibold">
              {order.customer.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
            </h3>
          </div>
          <p className="mt-3 text-sm font-semibold text-ink">{order.customer.preferredSlot}</p>
          <p className="mt-1 text-xs leading-relaxed text-cocoa-soft">
            {formatDate(order.customer.preferredDate, { weekday: 'long' })}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-cocoa-soft">
            {order.customer.fulfillment === 'pickup' ? (
              business.pickupAddress
            ) : (
              <>
                {order.customer.address}
                <br />
                {order.customer.deliveryArea}
              </>
            )}
          </p>
          {order.customer.notes ? (
            <div className="mt-3 rounded-xl bg-shell/60 p-3 text-xs leading-relaxed text-cocoa-soft">
              <span className="font-semibold text-cocoa">Your note:</span> {order.customer.notes}
            </div>
          ) : null}
        </div>
      </div>

      <OrderSummary
        items={order.items}
        subtotal={order.subtotal}
        deliveryFee={order.deliveryFee}
        total={order.total}
        title="Items in this order"
      />
    </div>
  )
}

export function TrackOrderPage() {
  const { currentUser } = useAuth()
  const { findOrder, findOrdersForUser } = useOrders()
  const [searchParams] = useSearchParams()
  const [reference, setReference] = useState(searchParams.get('ref') ?? '')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const myOrders = currentUser ? findOrdersForUser(currentUser.id) : []

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const order = findOrder(reference)
    if (!order) {
      setError('We couldn’t find that reference. Check the code on your confirmation page.')
      setSelectedOrder(null)
      return
    }
    if (order.userId === currentUser?.id) {
      setSelectedOrder(order)
      return
    }
    if (lastFour(order.customer.phone) !== lastFour(phone)) {
      setError('That phone number doesn’t match this order. Use the number entered at checkout.')
      setSelectedOrder(null)
      return
    }
    setSelectedOrder(order)
  }

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-8xl px-4 pb-10 pt-12 sm:px-6 lg:px-10 lg:pb-14 lg:pt-16">
          <p className="eyebrow">Order tracking</p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl font-semibold leading-[0.96] tracking-[-0.05em] sm:text-6xl lg:text-7xl">
            Where’s my box?
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-cocoa-soft">
            Use your reference and the phone number from checkout. If you’re signed in, your orders
            are already here.
          </p>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="mx-auto grid max-w-8xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-12 lg:px-10">
          <div className="space-y-6 lg:sticky lg:top-28">
            {currentUser ? (
              <div className="rounded-3xl border border-line bg-paper p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow">Signed in</p>
                    <p className="mt-1 font-display text-xl font-semibold">{currentUser.name}</p>
                  </div>
                  <Link
                    to="/account"
                    className="text-xs font-semibold text-cocoa hover:underline"
                  >
                    Account
                  </Link>
                </div>
                {myOrders.length > 0 ? (
                  <div className="mt-4 space-y-2">
                    {myOrders.map((order) => (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-cream/60 px-3 py-2.5 text-left transition hover:border-cocoa/30"
                      >
                        <div>
                          <p className="text-xs font-semibold text-ink">{order.reference}</p>
                          <p className="text-[0.62rem] text-cocoa-soft">
                            {formatDate(order.createdAt)} · {orderLabels[order.orderStatus]}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-cocoa-soft" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-cocoa-soft">
                    No orders on this account yet. Place a pre-order while signed in and it will
                    appear here.
                  </p>
                )}
              </div>
            ) : null}

            <div className="rounded-3xl border border-line bg-paper p-5">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-cocoa" />
                <h2 className="font-display text-2xl font-semibold tracking-tight">
                  Look up an order
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-cocoa-soft">
                Guests need the reference and the last 4 digits of the phone number used at checkout.
              </p>
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                <Field label="Order reference" htmlFor="reference" required>
                  <Input
                    id="reference"
                    value={reference}
                    onChange={(event) => setReference(event.target.value)}
                    placeholder="DB-260105-A7K2"
                    autoCapitalize="characters"
                  />
                </Field>
                <Field label="Last 4 digits of phone" htmlFor="phone" required>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="4567"
                    inputMode="numeric"
                    maxLength={4}
                  />
                </Field>
                {error ? (
                  <p className="rounded-xl bg-danger/5 px-3 py-2 text-xs font-medium text-danger" role="alert">
                    {error}
                  </p>
                ) : null}
                <Button type="submit" className="w-full">
                  Find my order
                </Button>
              </form>
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-soft/45 p-3 text-[0.68rem] leading-relaxed text-cocoa-soft">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Tracking is frontend-only. Orders are stored in this browser and are not synced to
                another device yet.
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-shell/40 p-4 text-xs leading-relaxed text-cocoa-soft">
              Need help? Message{' '}
              <a
                href={business.instagram}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-cocoa hover:underline"
              >
                @dearbake2026
              </a>{' '}
              with your reference.
            </div>
          </div>

          <div>
            {selectedOrder ? (
              <OrderTracker order={selectedOrder} />
            ) : (
              <div className="flex min-h-[28rem] flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-paper/55 px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blush-soft text-cocoa">
                  <PackageCheck className="h-6 w-6" />
                </div>
                <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight">
                  Your order will show up here.
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-cocoa-soft">
                  Enter a reference to see the payment status, bake progress, and pickup or delivery
                  details. If you’re signed in, pick one of your recent orders.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-cocoa-soft">
                  <Badge variant="outline">
                    <CircleDashed className="h-3 w-3" />
                    Pending
                  </Badge>
                  <Badge variant="outline">Preparing</Badge>
                  <Badge variant="outline">Ready</Badge>
                  <Badge variant="outline">Completed</Badge>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
