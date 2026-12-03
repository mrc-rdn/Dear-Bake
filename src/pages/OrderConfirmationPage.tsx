import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Banknote,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  PackageCheck,
  QrCode,
  Truck,
} from 'lucide-react'
import { useOrders } from '../context/OrdersContext'
import { useToast } from '../context/ToastContext'
import { business } from '../data/business'
import { formatDate } from '../lib/utils'
import { formatPHP } from '../lib/utils'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { OrderSummary } from '../components/shared/OrderSummary'
import { EmptyState } from '../components/shared/EmptyState'
import { PaymentStatusBadge, OrderStatusBadge } from '../components/shared/StatusBadge'

export function OrderConfirmationPage() {
  const { reference } = useParams()
  const { findOrder } = useOrders()
  const { toast } = useToast()
  const order = reference ? findOrder(reference) : undefined

  if (!order) {
    return (
      <div className="mx-auto max-w-8xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={PackageCheck}
            title="We couldn’t find that order"
            description="The reference may be mistyped, or this order was placed in a different browser. Try tracking it with the reference and phone number."
            action={
              <Button asChild>
                <Link to="/track">Track an order</Link>
              </Button>
            }
          />
        </div>
      </div>
    )
  }

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(order.reference)
      toast('Order reference copied.', 'success')
    } catch {
      toast('Couldn’t copy the reference. You can select it manually.', 'error')
    }
  }

  return (
    <>
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-8xl px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <div className="max-w-3xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
              <Check className="h-7 w-7" />
            </div>
            <p className="eyebrow mt-6">Order received</p>
            <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.96] tracking-[-0.04em] sm:text-6xl">
              Thank you!
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-cocoa-soft">
              Your order is confirmed. Save this reference number — you will need it to track your
              order and check your payment status.
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-cocoa-soft">
              Your pre-order is in Joyce’s inbox. Keep this reference handy — it’s how you’ll track
              the order and confirm the payment.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-line bg-cream px-4 py-2.5">
                <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-cocoa-soft">
                  Order reference
                </span>
                <p className="font-display text-xl font-semibold tracking-wide text-ink">
                  {order.reference}
                </p>
              </div>
              <Button type="button" variant="secondary" onClick={copyReference}>
                <Copy className="h-4 w-4" />
                Copy reference
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <PaymentStatusBadge status={order.paymentStatus} />
              <OrderStatusBadge status={order.orderStatus} />
              <Badge variant="outline">
                {order.paymentMethod === 'gcash' ? 'GCash' : 'Cash at handover'}
              </Badge>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="mx-auto grid max-w-8xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-12 lg:px-10">
          <div className="space-y-6">
            {order.paymentMethod === 'gcash' ? (
              <div className="rounded-3xl border border-line bg-paper p-5 sm:p-7">
                <div className="flex items-start gap-3">
                  <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-tight">
                      Send your GCash payment
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-cocoa-soft">
                      Your order stays <strong className="font-semibold text-cocoa">Pending verification</strong>{' '}
                      until Joyce checks the payment in her GCash app. Submitting this order is not
                      proof of payment.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-[10rem_1fr]">
                  <div className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-cocoa/25 bg-shell/40 p-4 text-center">
                    {business.gcashQr ? (
                      <img
                        src={business.gcashQr}
                        alt="DearBake GCash QR code"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <>
                        <QrCode className="h-9 w-9 text-cocoa-soft" />
                        <p className="mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-cocoa-soft">
                          GCash QR placeholder
                        </p>
                        <p className="mt-1 text-[0.58rem] leading-tight text-cocoa-soft/70">
                          Owner must add the real QR before launch
                        </p>
                      </>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-cocoa-soft">Amount to pay</p>
                    <p className="font-display text-3xl font-semibold text-ink">
                      {formatPHP(order.total)}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-cocoa-soft">
                      {business.gcashName}
                      <br />
                      {business.gcashNumber}
                      <span className="ml-1 font-semibold uppercase tracking-[0.08em] text-warning">
                        placeholder
                      </span>
                    </p>
                    <div className="mt-4 rounded-xl border border-warning/20 bg-warning/5 px-3 py-2 text-[0.68rem] leading-relaxed text-warning">
                      Do not send money to the placeholder account. Replace the GCash details in
                      <code className="mx-1 rounded bg-paper px-1 py-0.5 text-[0.62rem]">
                        src/data/business.ts
                      </code>
                      first.
                    </div>
                  </div>
                </div>

                <ol className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    'Pay the exact total using the QR or the number shown above.',
                    'Send your screenshot or reference number to Joyce on Instagram.',
                    'Wait for Joyce to verify the payment. Your status will update to Paid.',
                  ].map((step, index) => (
                    <li key={step} className="rounded-xl bg-shell/50 p-4 text-sm leading-relaxed text-cocoa-soft">
                      <span className="mb-3 flex h-7 w-7 items-center justify-center rounded-full bg-cocoa text-xs font-bold text-paper">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-xs text-cocoa-soft">
                  <span className="font-medium text-cocoa">GCash reference on file:</span>
                  <span className="rounded-full bg-shell px-3 py-1 font-mono text-[0.7rem] text-ink">
                    {order.gcashReference ?? 'Not provided'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-line bg-paper p-5 sm:p-7">
                <div className="flex items-start gap-3">
                  <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-tight">
                      Prepare the cash
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-cocoa-soft">
                      Pay <strong className="font-semibold text-cocoa">{formatPHP(order.total)}</strong>{' '}
                      when you {order.customer.fulfillment === 'pickup' ? 'pick up' : 'receive'} your
                      order. Your payment status will stay Unpaid until Joyce receives it.
                    </p>
                  </div>
                </div>
                <div className="mt-5 rounded-2xl bg-blue-soft/55 p-4 text-sm text-cocoa-soft">
                  <p className="font-semibold text-ink">Please bring the exact amount if you can.</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    It keeps the handover quick, especially during the Saturday pickup window.
                  </p>
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-line bg-paper p-5 sm:p-7">
              <h2 className="font-display text-2xl font-semibold tracking-tight">Order details</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="eyebrow">Customer</p>
                  <p className="mt-2 text-sm font-semibold text-ink">{order.customer.fullName}</p>
                  <p className="text-xs text-cocoa-soft">{order.customer.phone}</p>
                  {order.customer.email ? (
                    <p className="text-xs text-cocoa-soft">{order.customer.email}</p>
                  ) : null}
                </div>
                <div>
                  <p className="eyebrow">
                    {order.customer.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
                  </p>
                  <div className="mt-2 flex gap-2 text-xs leading-relaxed text-cocoa-soft">
                    {order.customer.fulfillment === 'pickup' ? (
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cocoa" />
                    ) : (
                      <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cocoa" />
                    )}
                    <div>
                      <p className="font-medium text-cocoa">{order.customer.preferredSlot}</p>
                      <p>{formatDate(order.customer.preferredDate, { weekday: 'long' })}</p>
                      {order.customer.fulfillment === 'delivery' ? (
                        <p className="mt-1">
                          {order.customer.address}
                          <br />
                          {order.customer.deliveryArea}
                        </p>
                      ) : (
                        <p className="mt-1">{business.pickupAddress}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {order.customer.notes ? (
                <div className="mt-5 rounded-xl bg-shell/60 p-4">
                  <p className="eyebrow">Note for Joyce</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-cocoa-soft">{order.customer.notes}</p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="space-y-5 lg:sticky lg:top-28">
            <OrderSummary
              items={order.items}
              subtotal={order.subtotal}
              deliveryFee={order.deliveryFee}
              total={order.total}
              title="Your order"
              note="Prices and availability are locked into this order. The menu may change for the next bake."
              footer={
                <>
                  <Button asChild size="lg" className="h-14 w-full text-base">
                    <Link to={`/track?ref=${order.reference}`}>
                      Track My Order
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" className="mt-2 h-12 w-full text-base">
                    <Link to="/menu">Order more products</Link>
                  </Button>
                </>
              }
            />

            <div className="rounded-2xl border border-line bg-blue-soft/45 p-4 text-xs leading-relaxed text-cocoa-soft">
              <p className="font-semibold text-ink">Need to send proof?</p>
              <p className="mt-1">
                Message Joyce on Instagram{' '}
                <a
                  href={business.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-cocoa hover:underline"
                >
                  <MessageCircle className="h-3 w-3" />
                  @dearbake2026
                </a>{' '}
                with your reference number.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-paper p-4 text-xs leading-relaxed text-cocoa-soft">
              This is a frontend prototype. The order is saved in this browser only. No GCash
              payment is processed and no message is sent automatically.
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
