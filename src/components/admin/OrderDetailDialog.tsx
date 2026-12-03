import { useEffect, useState } from 'react'
import {
  Banknote,
  Check,
  Clock,
  Copy,
  MapPin,
  MessageSquare,
  PackageCheck,
  QrCode,
  Truck,
  UserRound,
} from 'lucide-react'
import type { Order, OrderStatus, PaymentStatus } from '../../types'
import { useOrders } from '../../context/OrdersContext'
import { useToast } from '../../context/ToastContext'
import { formatDate, formatDateTime, formatPHP, lastFour } from '../../lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Input } from '../ui/input'
import { Field } from '../ui/field'
import { Select } from '../ui/select'
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  orderLabels,
  paymentLabels,
} from '../shared/StatusBadge'

const orderStatusOptions: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'completed',
  'cancelled',
]

const paymentStatusOptions: PaymentStatus[] = ['unpaid', 'pending_verification', 'paid', 'rejected']

interface OrderDetailDialogProps {
  order: Order | null
  onOpenChange: (open: boolean) => void
}

export function OrderDetailDialog({ order, onOpenChange }: OrderDetailDialogProps) {
  const { updateOrderStatus, updatePaymentStatus } = useOrders()
  const { toast } = useToast()
  const [statusDraft, setStatusDraft] = useState<OrderStatus>('pending')
  const [statusNote, setStatusNote] = useState('')
  const [paymentNote, setPaymentNote] = useState('')
  const [loadedReference, setLoadedReference] = useState<string | undefined>()

  useEffect(() => {
    if (order && order.reference !== loadedReference) {
      setStatusDraft(order.orderStatus)
      setStatusNote('')
      setPaymentNote('')
      setLoadedReference(order.reference)
    }
  }, [loadedReference, order])

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toast(`${label} copied.`, 'success')
    } catch {
      toast(`Couldn’t copy the ${label.toLowerCase()}.`, 'error')
    }
  }

  const handleStatusUpdate = () => {
    if (!order) return
    if (statusDraft === order.orderStatus && !statusNote.trim()) {
      toast('Choose a different status or add a note first.', 'info')
      return
    }
    updateOrderStatus(order.reference, statusDraft, statusNote)
    setStatusNote('')
    toast(`Order marked ${orderLabels[statusDraft].toLowerCase()}.`, 'success')
  }

  const handlePaymentUpdate = (status: PaymentStatus) => {
    if (!order) return
    updatePaymentStatus(order.reference, status, paymentNote)
    setPaymentNote('')
    toast(`Payment marked ${paymentLabels[status].toLowerCase()}.`, 'success')
  }

  return (
    <Dialog open={Boolean(order)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-4xl p-0">
        {order ? (
          <div>
            <div className="border-b border-line bg-shell/35 px-5 py-5 pr-12 sm:px-7">
              <DialogHeader className="mb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={order.orderStatus} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <Badge variant="outline">
                    {order.paymentMethod === 'gcash' ? 'GCash' : 'Cash at handover'}
                  </Badge>
                </div>
                <DialogTitle className="mt-3 flex flex-wrap items-center gap-2 text-3xl">
                  {order.reference}
                  <button
                    type="button"
                    onClick={() => copyText(order.reference, 'Reference')}
                    className="rounded-lg p-1.5 text-cocoa-soft transition hover:bg-paper hover:text-ink"
                    aria-label="Copy order reference"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </DialogTitle>
                <DialogDescription>
                  Placed {formatDateTime(order.createdAt)} · Updated {formatDateTime(order.updatedAt)}
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="grid gap-6 px-5 py-6 sm:px-7 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="space-y-5">
                <section className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex items-center gap-2">
                    <UserRound className="h-4 w-4 text-cocoa" />
                    <h3 className="font-display text-xl font-semibold">Customer</h3>
                  </div>
                  <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="font-semibold text-ink">{order.customer.fullName}</p>
                      <p className="text-xs text-cocoa-soft">{order.customer.phone}</p>
                      <p className="text-xs text-cocoa-soft">{order.customer.email || 'No email'}</p>
                    </div>
                    <div className="text-xs leading-relaxed text-cocoa-soft">
                      <p className="flex items-start gap-1.5">
                        {order.customer.fulfillment === 'pickup' ? (
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        )}
                        <span>
                          {order.customer.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'} ·{' '}
                          {order.customer.preferredSlot}
                          <br />
                          {formatDate(order.customer.preferredDate, { weekday: 'long' })}
                        </span>
                      </p>
                      {order.customer.fulfillment === 'delivery' ? (
                        <p className="mt-2">
                          {order.customer.address}
                          <br />
                          {order.customer.deliveryArea}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  {order.customer.notes ? (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-blush-soft/50 p-3 text-xs leading-relaxed text-cocoa">
                      <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {order.customer.notes}
                    </div>
                  ) : null}
                </section>

                <section className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex items-center gap-2">
                    <PackageCheck className="h-4 w-4 text-cocoa" />
                    <h3 className="font-display text-xl font-semibold">Items</h3>
                  </div>
                  <ul className="mt-3 divide-y divide-line">
                    {order.items.map((item, index) => (
                      <li
                        key={`${item.productId}-${item.variantName ?? ''}-${index}`}
                        className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <img
                          src={item.image}
                          alt=""
                          className="image-warm h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-ink">{item.name}</p>
                          <p className="text-[0.65rem] text-cocoa-soft">
                            {item.variantName ? `${item.variantName} · ` : ''}
                            {item.quantity} × {formatPHP(item.unitPrice)}
                          </p>
                        </div>
                        <p className="text-xs font-semibold tabular-nums text-cocoa">
                          {formatPHP(item.unitPrice * item.quantity)}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 space-y-1 border-t border-line pt-3 text-xs">
                    <div className="flex justify-between text-cocoa-soft">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatPHP(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-cocoa-soft">
                      <span>Delivery fee</span>
                      <span className="tabular-nums">{formatPHP(order.deliveryFee)}</span>
                    </div>
                    <div className="flex justify-between pt-1 text-sm font-semibold text-ink">
                      <span>Total</span>
                      <span className="font-display text-xl tabular-nums">{formatPHP(order.total)}</span>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-line bg-paper p-4">
                  <p className="eyebrow">Timeline</p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-ink">Order status</p>
                      <ol className="mt-2 space-y-2">
                        {[...order.statusHistory].reverse().map((event, index) => (
                          <li key={`${event.status}-${event.at}-${index}`} className="flex gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cocoa" />
                            <div>
                              <p className="text-[0.65rem] font-semibold text-cocoa">
                                {orderLabels[event.status]}
                              </p>
                              <p className="text-[0.6rem] text-cocoa-soft">
                                {formatDateTime(event.at)}
                              </p>
                              {event.note ? (
                                <p className="mt-0.5 text-[0.62rem] leading-relaxed text-cocoa-soft">
                                  {event.note}
                                </p>
                              ) : null}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-ink">Payment status</p>
                      <ol className="mt-2 space-y-2">
                        {[...order.paymentHistory].reverse().map((event, index) => (
                          <li key={`${event.status}-${event.at}-${index}`} className="flex gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blush" />
                            <div>
                              <p className="text-[0.65rem] font-semibold text-cocoa">
                                {paymentLabels[event.status]}
                              </p>
                              <p className="text-[0.6rem] text-cocoa-soft">
                                {formatDateTime(event.at)}
                              </p>
                              {event.note ? (
                                <p className="mt-0.5 text-[0.62rem] leading-relaxed text-cocoa-soft">
                                  {event.note}
                                </p>
                              ) : null}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </section>
              </div>

              <div className="space-y-5">
                <section className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex items-center gap-2">
                    {order.paymentMethod === 'gcash' ? (
                      <QrCode className="h-4 w-4 text-cocoa" />
                    ) : (
                      <Banknote className="h-4 w-4 text-cocoa" />
                    )}
                    <h3 className="font-display text-xl font-semibold">Payment</h3>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <PaymentStatusBadge status={order.paymentStatus} />
                    <span className="text-xs text-cocoa-soft">
                      {order.paymentMethod === 'gcash' ? 'GCash' : 'Cash'} · {formatPHP(order.total)}
                    </span>
                  </div>

                  {order.paymentMethod === 'gcash' ? (
                    <div className="mt-3 rounded-xl bg-shell/60 p-3">
                      <p className="text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-cocoa-soft">
                        Customer’s GCash reference
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-ink">
                          {order.gcashReference || 'Not provided'}
                        </span>
                        {order.gcashReference ? (
                          <button
                            type="button"
                            onClick={() => copyText(order.gcashReference!, 'GCash reference')}
                            className="rounded p-1 text-cocoa-soft transition hover:bg-paper hover:text-ink"
                            aria-label="Copy GCash reference"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl bg-blue-soft/55 p-3 text-xs leading-relaxed text-cocoa-soft">
                      Cash is collected at handover. Record it only after the money is in hand.
                    </p>
                  )}

                  {order.paymentMethod === 'gcash' && order.paymentStatus !== 'paid' ? (
                    <p className="mt-2 rounded-xl border border-warning/20 bg-warning/5 p-2.5 text-[0.65rem] leading-relaxed text-warning">
                      Check the GCash app yourself. This screen never verifies a payment
                      automatically.
                    </p>
                  ) : null}

                  <div className="mt-3">
                    <Field
                      label="Payment note"
                      htmlFor="payment-note"
                      hint="Optional. Saved to the payment history."
                    >
                      <Input
                        id="payment-note"
                        value={paymentNote}
                        onChange={(event) => setPaymentNote(event.target.value)}
                        placeholder="Reference checked in GCash app"
                      />
                    </Field>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {order.paymentStatus !== 'paid' ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handlePaymentUpdate('paid')}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {order.paymentMethod === 'gcash' ? 'Verify as paid' : 'Record cash'}
                      </Button>
                    ) : null}
                    {order.paymentStatus === 'pending_verification' ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handlePaymentUpdate('rejected')}
                      >
                        Reject payment
                      </Button>
                    ) : null}
                    {order.paymentStatus === 'paid' || order.paymentStatus === 'rejected' ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePaymentUpdate('unpaid')}
                      >
                        Reopen as unpaid
                      </Button>
                    ) : null}
                  </div>
                </section>

                <section className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-cocoa" />
                    <h3 className="font-display text-xl font-semibold">Update order</h3>
                  </div>
                  <div className="mt-3 space-y-3">
                    <Field label="Order status" htmlFor="order-status">
                      <Select
                        id="order-status"
                        value={statusDraft}
                        onChange={(event) => setStatusDraft(event.target.value as OrderStatus)}
                      >
                        {orderStatusOptions.map((status) => (
                          <option key={status} value={status}>
                            {orderLabels[status]}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field
                      label="Status note"
                      htmlFor="status-note"
                      hint="Shown to the customer in the timeline."
                    >
                      <Input
                        id="status-note"
                        value={statusNote}
                        onChange={(event) => setStatusNote(event.target.value)}
                        placeholder="In the oven, ready at 10 AM…"
                      />
                    </Field>
                    <Button type="button" className="w-full" onClick={handleStatusUpdate}>
                      Save order status
                    </Button>
                  </div>
                </section>

                <section className="rounded-2xl border border-line bg-blue-soft/45 p-4 text-xs leading-relaxed text-cocoa-soft">
                  <p className="font-semibold text-ink">Manual updates only</p>
                  <p className="mt-1">
                    Marking payments and orders is the owner’s job in this prototype. Nothing is
                    verified or sent automatically. This order is stored in this browser only.
                  </p>
                  <p className="mt-2 font-mono text-[0.6rem] text-cocoa-soft/80">
                    Customer phone ends in {lastFour(order.customer.phone)}
                  </p>
                </section>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-shell/35 px-5 py-3 text-[0.65rem] text-cocoa-soft sm:px-7">
              <span className="font-mono">{order.id}</span>
              <span>{paymentStatusOptions.length} payment states · owner-controlled</span>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
