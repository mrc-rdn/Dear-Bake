import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  Clock,
  Info,
  MapPin,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import type { FulfillmentMethod, OrderItem, PaymentMethod } from '../types'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrdersContext'
import { business } from '../data/business'
import { formatBakeDate, formatCutoff, getOrderingWindow, getSlotValue } from '../lib/schedule'
import { cn, formatPHP, isValidPHPhone } from '../lib/utils'
import { Button } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { Input } from '../components/ui/input'
import { Select } from '../components/ui/select'
import { Textarea } from '../components/ui/textarea'
import { OrderSummary } from '../components/shared/OrderSummary'
import { EmptyState } from '../components/shared/EmptyState'

interface FormState {
  fullName: string
  phone: string
  email: string
  fulfillment: FulfillmentMethod
  address: string
  deliveryArea: string
  notes: string
  paymentMethod: PaymentMethod
  gcashReference: string
  acceptedTerms: boolean
}

type FormErrors = Partial<Record<keyof FormState, string>>

function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  icon: Icon,
  title,
  description,
}: {
  name: string
  value: string
  checked: boolean
  onChange: () => void
  icon: typeof PackageCheck
  title: string
  description: string
}) {
  return (
    <label
      className={cn(
        'relative flex cursor-pointer gap-4 rounded-2xl border bg-paper p-4 transition',
        checked ? 'border-cocoa bg-blush-soft/40 shadow-sm' : 'border-line hover:border-cocoa/40',
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <div
        className={cn(
          'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
          checked ? 'bg-cocoa text-paper' : 'bg-shell text-cocoa',
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 py-0.5">
        <p className="text-base font-semibold text-ink">{title}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-cocoa-soft">{description}</p>
      </div>
      {checked ? (
        <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-cocoa text-paper">
          <Check className="h-3.5 w-3.5" />
        </span>
      ) : null}
    </label>
  )
}

export function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const { currentUser } = useAuth()
  const { addOrder } = useOrders()
  const navigate = useNavigate()
  const { bakeDate, cutoffDate } = getOrderingWindow()
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<FormState>({
    fullName: currentUser?.name ?? '',
    phone: currentUser?.phone ?? '',
    email: currentUser?.email ?? '',
    fulfillment: 'pickup',
    address: '',
    deliveryArea: business.deliveryAreas[0] ?? '',
    notes: '',
    paymentMethod: 'gcash',
    gcashReference: '',
    acceptedTerms: false,
  })

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-8xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={PackageCheck}
            title="There’s nothing to check out yet"
            description="Your box is empty. Pick a few bakes from this week’s menu, then come back here."
            action={
              <Button asChild>
                <Link to="/menu">Browse the menu</Link>
              </Button>
            }
          />
        </div>
      </div>
    )
  }

  const deliveryFee = form.fulfillment === 'delivery' ? business.deliveryFee : 0
  const total = subtotal + deliveryFee

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const validate = () => {
    const next: FormErrors = {}
    if (form.fullName.trim().length < 2) next.fullName = 'Please enter your full name.'
    if (!isValidPHPhone(form.phone)) {
      next.phone = 'Use a Philippine mobile number, like 0917 123 4567.'
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'That email doesn’t look right.'
    }
    if (form.fulfillment === 'delivery') {
      if (!form.deliveryArea) next.deliveryArea = 'Choose a delivery area.'
      if (form.address.trim().length < 10) {
        next.address = 'Add a complete delivery address so Joyce can find you.'
      }
    }
    if (form.paymentMethod === 'gcash' && form.gcashReference.trim().length < 6) {
      next.gcashReference = 'Enter the GCash reference number after you pay.'
    }
    if (!form.acceptedTerms) {
      next.acceptedTerms = 'Please confirm the pre-order and payment terms.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const orderItems: OrderItem[] = items.map((item) => ({
      productId: item.productId,
      name: item.name,
      variantName: item.variantName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      image: item.image,
    }))
    const order = addOrder({
      customer: {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        fulfillment: form.fulfillment,
        address: form.fulfillment === 'delivery' ? form.address.trim() : undefined,
        deliveryArea: form.fulfillment === 'delivery' ? form.deliveryArea : undefined,
        preferredDate: bakeDate.toISOString(),
        preferredSlot: getSlotValue(form.fulfillment),
        notes: form.notes.trim() || undefined,
      },
      items: orderItems,
      paymentMethod: form.paymentMethod,
      gcashReference: form.paymentMethod === 'gcash' ? form.gcashReference : undefined,
      userId: currentUser?.id,
    })
    clearCart()
    navigate(`/order/${order.reference}`)
  }

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-8xl px-4 pb-8 pt-10 sm:px-6 lg:px-10 lg:pb-10 lg:pt-14">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-sm font-medium text-cocoa-soft transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to your cart
          </Link>
          <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Checkout</p>
              <h1 className="mt-2 font-display text-5xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">
                Almost there.
              </h1>
            </div>
            <div className="rounded-2xl border border-line bg-paper px-4 py-3">
              <p className="text-base font-semibold text-cocoa">{formatBakeDate(bakeDate)}</p>
              <p className="mt-0.5 text-sm text-cocoa-soft">Order by {formatCutoff(cutoffDate)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto grid max-w-8xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-12 lg:px-10"
        >
          <div className="space-y-8">
            <div className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cocoa text-paper">
                  <span className="text-base font-bold">1</span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">Your details</h2>
                  <p className="mt-1 text-base text-cocoa-soft">
                    So Joyce knows who to bake for and how to reach you.
                  </p>
                </div>
              </div>

              {!currentUser ? (
                <div className="mt-5 flex flex-col gap-2 rounded-xl bg-shell/60 px-4 py-3 text-sm text-cocoa-soft sm:flex-row sm:items-center sm:justify-between">
                  <span>Have an account? Sign in to save this order.</span>
                  <Link to="/login" className="font-semibold text-cocoa hover:underline">
                    Sign in
                  </Link>
                </div>
              ) : null}

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="fullName" error={errors.fullName} required>
                  <Input
                    id="fullName"
                    value={form.fullName}
                    onChange={(event) => update('fullName', event.target.value)}
                    placeholder="Joyce Ardina"
                    autoComplete="name"
                  />
                </Field>
                <Field label="Mobile number" htmlFor="phone" error={errors.phone} required>
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={(event) => update('phone', event.target.value)}
                    placeholder="0917 123 4567"
                    inputMode="tel"
                    autoComplete="tel"
                  />
                </Field>
                <Field
                  label="Email"
                  htmlFor="email"
                  error={errors.email}
                  hint="Optional, but useful for your records."
                  className="sm:col-span-2"
                >
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(event) => update('email', event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </Field>
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cocoa text-paper">
                  <span className="text-base font-bold">2</span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    Pickup or delivery
                  </h2>
                  <p className="mt-1 text-base text-cocoa-soft">
                    Both are available for the {formatBakeDate(bakeDate)} bake.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <ChoiceCard
                  name="fulfillment"
                  value="pickup"
                  checked={form.fulfillment === 'pickup'}
                  onChange={() => update('fulfillment', 'pickup')}
                  icon={PackageCheck}
                  title="Pickup"
                  description={`${business.pickupSchedule} · ${business.pickupAddress}`}
                />
                <ChoiceCard
                  name="fulfillment"
                  value="delivery"
                  checked={form.fulfillment === 'delivery'}
                  onChange={() => update('fulfillment', 'delivery')}
                  icon={Truck}
                  title="Local delivery"
                  description={`${business.deliverySchedule} · ${formatPHP(business.deliveryFee)} placeholder fee`}
                />
              </div>

              {form.fulfillment === 'pickup' ? (
                <div className="mt-4 flex items-start gap-3 rounded-2xl bg-shell/60 p-4 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
                  <div>
                    <p className="font-semibold text-ink">Pickup address</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-cocoa-soft">
                      {business.pickupAddress}
                      <span className="ml-1 font-semibold uppercase tracking-[0.08em] text-warning">
                        placeholder
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-cocoa-soft">{business.pickupSchedule}</p>
                  </div>
                </div>
              ) : (
                <div className="mt-5 grid gap-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Delivery area"
                      htmlFor="deliveryArea"
                      error={errors.deliveryArea}
                      required
                    >
                      <Select
                        id="deliveryArea"
                        value={form.deliveryArea}
                        onChange={(event) => update('deliveryArea', event.target.value)}
                      >
                        {business.deliveryAreas.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Delivery fee" htmlFor="deliveryFee">
                      <div className="flex h-11 items-center rounded-xl border border-line bg-shell/60 px-3.5 text-sm text-cocoa-soft">
                        {formatPHP(business.deliveryFee)} · placeholder
                      </div>
                    </Field>
                  </div>
                  <Field
                    label="Complete delivery address"
                    htmlFor="address"
                    error={errors.address}
                    required
                  >
                    <Textarea
                      id="address"
                      value={form.address}
                      onChange={(event) => update('address', event.target.value)}
                      placeholder="House number, street, barangay, city, landmark"
                      className="min-h-20"
                      autoComplete="street-address"
                    />
                  </Field>
                  <p className="text-xs leading-relaxed text-cocoa-soft">
                    Delivery is limited to {business.deliveryAreas.join(', ')}. Joyce will confirm
                    the fee and the exact window after the order is received.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cocoa text-paper">
                  <span className="text-base font-bold">3</span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">Payment</h2>
                  <p className="mt-1 text-base text-cocoa-soft">
                    GCash payments are verified by Joyce. Cash is paid at handover.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <ChoiceCard
                  name="paymentMethod"
                  value="gcash"
                  checked={form.paymentMethod === 'gcash'}
                  onChange={() => update('paymentMethod', 'gcash')}
                  icon={QrCode}
                  title="GCash"
                  description="Scan the QR, pay the total, and enter your reference number."
                />
                <ChoiceCard
                  name="paymentMethod"
                  value="cash"
                  checked={form.paymentMethod === 'cash'}
                  onChange={() => update('paymentMethod', 'cash')}
                  icon={Banknote}
                  title="Cash"
                  description="Pay when you pick up or receive your order."
                />
              </div>

              {form.paymentMethod === 'gcash' ? (
                <div className="mt-5 rounded-2xl border border-line bg-shell/45 p-4 sm:p-5">
                  <div className="grid gap-5 sm:grid-cols-[9rem_1fr]">
                    <div className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-cocoa/25 bg-paper p-3 text-center">
                      {business.gcashQr ? (
                        <img
                          src={business.gcashQr}
                          alt="DearBake GCash QR code"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <>
                          <QrCode className="h-8 w-8 text-cocoa-soft" />
                          <p className="mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-cocoa-soft">
                            GCash QR placeholder
                          </p>
                          <p className="mt-1 text-[0.58rem] leading-tight text-cocoa-soft/70">
                            Add the owner’s real QR in business.ts
                          </p>
                        </>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        Pay {formatPHP(total)} to DearBake
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-cocoa-soft">
                        {business.gcashName} · {business.gcashNumber}
                      </p>
                      <div className="mt-3 rounded-xl border border-warning/20 bg-warning/5 px-3 py-2 text-[0.68rem] leading-relaxed text-warning">
                        The account details and QR above are placeholders. Replace them in
                        <code className="mx-1 rounded bg-paper px-1 py-0.5 text-[0.62rem]">
                          src/data/business.ts
                        </code>
                        before taking real payments.
                      </div>
                      <div className="mt-4">
                        <Field
                          label="GCash reference number"
                          htmlFor="gcashReference"
                          error={errors.gcashReference}
                          hint="Send the payment proof to Joyce on Instagram or Messenger. This field only records the reference."
                          required
                        >
                          <Input
                            id="gcashReference"
                            value={form.gcashReference}
                            onChange={(event) => update('gcashReference', event.target.value)}
                            placeholder="e.g. GX-1234567"
                          />
                        </Field>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-blue-soft/55 p-4 text-sm">
                  <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
                  <p className="leading-relaxed text-cocoa-soft">
                    Pay <strong className="font-semibold text-cocoa">{formatPHP(total)}</strong> in
                    cash when you {form.fulfillment === 'pickup' ? 'pick up' : 'receive'} your order.
                    The order will show as <strong className="font-semibold text-cocoa">Unpaid</strong>{' '}
                    until Joyce receives the payment.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
              <h2 className="font-display text-2xl font-semibold tracking-tight">A note for Joyce</h2>
              <p className="mt-1 text-sm text-cocoa-soft">
                Allergies, a gift note, a pickup instruction — anything she should know.
              </p>
              <div className="mt-4">
                <Field label="Order notes" htmlFor="notes" hint="Optional.">
                  <Textarea
                    id="notes"
                    value={form.notes}
                    onChange={(event) => update('notes', event.target.value)}
                    placeholder="e.g. Please write “Happy birthday, Mia” on the box."
                  />
                </Field>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:sticky lg:top-28">
            <OrderSummary
              items={items}
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              total={total}
              note={
                form.paymentMethod === 'gcash'
                  ? 'After submitting, your order will be Pending verification. Joyce checks the GCash payment manually before marking it Paid.'
                  : 'After submitting, your order will be Unpaid. Pay in cash at pickup or delivery.'
              }
              footer={
                <>
                  <label className="mb-4 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-cocoa-soft">
                    <input
                      type="checkbox"
                      checked={form.acceptedTerms}
                      onChange={(event) => update('acceptedTerms', event.target.checked)}
                      className="mt-0.5 h-5 w-5 rounded border-line text-cocoa focus:ring-cocoa"
                    />
                    <span>
                      I understand this is a pre-order. Orders close{' '}
                      {formatCutoff(cutoffDate)}, and GCash payments are checked manually by Joyce.
                    </span>
                  </label>
                  {errors.acceptedTerms ? (
                    <p className="mb-3 text-sm font-medium text-danger" role="alert">
                      {errors.acceptedTerms}
                    </p>
                  ) : null}
                  <Button type="submit" size="lg" className="h-14 w-full text-base font-semibold" disabled={submitting}>
                    {submitting ? 'Placing your order…' : 'Place My Order'}
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                  <div className="mt-3 flex items-center justify-center gap-2 text-sm text-cocoa-soft">
                    <ShieldCheck className="h-4 w-4" />
                    No account needed
                  </div>
                </>
              }
            />

            <div className="rounded-2xl border border-line bg-blue-soft/45 p-4">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
                <div>
                  <p className="text-sm font-semibold text-ink">What happens next</p>
                  <p className="mt-1 text-xs leading-relaxed text-cocoa-soft">
                    You’ll get a reference number and a payment summary. Joyce will verify GCash
                    payments or collect cash at handover, then update the order status.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-2xl border border-line bg-paper p-4 text-xs leading-relaxed text-cocoa-soft">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
              This is a frontend prototype. No payment is processed here, and no order is sent to
              the owner’s phone.
            </div>
          </div>
        </form>
      </section>
    </>
  )
}
