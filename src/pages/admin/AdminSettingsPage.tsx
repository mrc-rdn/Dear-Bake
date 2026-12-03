import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Database,
  MapPin,
  QrCode,
  RefreshCcw,
  Settings2,
  ShieldCheck,
  Store,
  Truck,
  UserRound,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useCatalog } from '../../context/CatalogContext'
import { useOrders } from '../../context/OrdersContext'
import { useToast } from '../../context/ToastContext'
import { business, PLACEHOLDER_NOTE } from '../../data/business'
import { STORAGE_KEYS } from '../../lib/storage'
import { formatPHP } from '../../lib/utils'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { ConfirmDialog } from '../../components/admin/ConfirmDialog'
import { InstagramIcon } from '../../components/shared/InstagramIcon'

type ResetTarget = 'menu' | 'orders' | 'all' | 'cart'

const resetCopy: Record<ResetTarget, { title: string; description: string; confirmLabel: string }> = {
  menu: {
    title: 'Reset the menu?',
    description:
      'This restores the original sample sections, bakes, prices, and availability. Any menu edits you made in this browser will be lost.',
    confirmLabel: 'Reset menu',
  },
  orders: {
    title: 'Reset the orders?',
    description:
      'This replaces every order with the original five demo orders. New orders you placed in this browser will be lost.',
    confirmLabel: 'Reset orders',
  },
  all: {
    title: 'Reset all demo data?',
    description:
      'This restores the sample menu and demo orders, and empties the cart. Your demo account sign-in stays active.',
    confirmLabel: 'Reset everything',
  },
  cart: {
    title: 'Empty the cart?',
    description: 'This removes every item from the current box. It does not affect orders or the menu.',
    confirmLabel: 'Empty cart',
  },
}

export function AdminSettingsPage() {
  const { currentUser } = useAuth()
  const { resetCatalog } = useCatalog()
  const { resetOrders } = useOrders()
  const { clearCart, itemCount } = useCart()
  const { toast } = useToast()
  const [resetTarget, setResetTarget] = useState<ResetTarget | null>(null)

  const handleReset = (target: ResetTarget) => {
    if (target === 'menu') {
      resetCatalog()
      toast('Menu restored to the sample catalog.', 'success')
    }
    if (target === 'orders') {
      resetOrders()
      toast('Orders restored to the demo set.', 'success')
    }
    if (target === 'cart') {
      clearCart()
      toast('Cart emptied.', 'info')
    }
    if (target === 'all') {
      resetCatalog()
      resetOrders()
      clearCart()
      toast('All demo data restored.', 'success')
    }
    setResetTarget(null)
  }

  const businessDetails = [
    { label: 'Owner', value: business.owner, icon: UserRound, placeholder: false },
    { label: 'Pickup address', value: business.pickupAddress, icon: MapPin, placeholder: true },
    { label: 'Business phone', value: business.phone, icon: Store, placeholder: true },
    { label: 'Email', value: business.email, icon: Store, placeholder: true },
    { label: 'GCash name', value: business.gcashName, icon: QrCode, placeholder: true },
    { label: 'GCash number', value: business.gcashNumber, icon: QrCode, placeholder: true },
    {
      label: 'Delivery fee',
      value: `${formatPHP(business.deliveryFee)} · ${business.deliveryAreas.join(', ')}`,
      icon: Truck,
      placeholder: business.deliveryFeeIsPlaceholder,
    },
    { label: 'Pickup window', value: business.pickupSchedule, icon: Clock, placeholder: true },
    { label: 'Delivery window', value: business.deliverySchedule, icon: Clock, placeholder: true },
  ]

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Settings</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
            The fine print.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cocoa-soft">
            Review the details that are still placeholders, and reset the demo data when you need a
            clean slate.
          </p>
        </div>
        <Badge variant="warning">
          <AlertTriangle className="h-3 w-3" />
          Launch details pending
        </Badge>
      </div>

      <div className="mt-7 flex items-start gap-3 rounded-2xl border border-warning/25 bg-warning/5 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
        <div>
          <p className="text-sm font-semibold text-ink">{PLACEHOLDER_NOTE}</p>
          <p className="mt-1 text-xs leading-relaxed text-cocoa-soft">
            The owner’s real address, contact details, GCash QR, final delivery fee, and schedule
            were not supplied for this prototype. Update them in{' '}
            <code className="rounded bg-paper px-1.5 py-0.5 text-[0.65rem] text-cocoa">
              src/data/business.ts
            </code>{' '}
            before sharing this with customers.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Business details</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight">
                What customers see
              </h2>
            </div>
            <Settings2 className="h-5 w-5 text-cocoa-soft" />
          </div>

          <dl className="mt-4 divide-y divide-line">
            {businessDetails.map((item) => (
              <div key={item.label} className="flex items-start gap-3 py-3">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-cocoa-soft" />
                <div className="min-w-0 flex-1">
                  <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-cocoa-soft">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink">{item.value}</dd>
                </div>
                {item.placeholder ? <Badge variant="warning">Placeholder</Badge> : null}
              </div>
            ))}
            <div className="flex items-start gap-3 py-3">
              <InstagramIcon className="mt-0.5 h-4 w-4 shrink-0 text-cocoa-soft" />
              <div className="min-w-0 flex-1">
                <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-cocoa-soft">
                  Instagram
                </dt>
                <dd className="mt-0.5 truncate text-sm text-ink">
                  <a
                    href={business.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    @dearbake2026
                  </a>
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-4 rounded-2xl border border-line bg-shell/45 p-4 text-xs leading-relaxed text-cocoa-soft">
            <p className="font-semibold text-ink">Editing business details</p>
            <p className="mt-1">
              There is no settings form for these values yet on purpose — they are owner-supplied
              business facts, not demo content. Edit the typed object in{' '}
              <code className="rounded bg-paper px-1 py-0.5 text-[0.62rem] text-cocoa">
                src/data/business.ts
              </code>
              . Keep the object shape intact.
            </p>
          </div>
        </section>

        <div className="space-y-5">
          <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-cocoa" />
              <h2 className="font-display text-2xl font-semibold tracking-tight">Owner account</h2>
            </div>
            <div className="mt-3 rounded-2xl bg-shell/50 p-4">
              <p className="text-sm font-semibold text-ink">{currentUser?.name}</p>
              <p className="text-xs text-cocoa-soft">{currentUser?.email}</p>
              <p className="mt-2 text-[0.65rem] leading-relaxed text-cocoa-soft">
                Signed in through the demo owner account. Authentication and roles are local only;
                they will move to Supabase Auth in production.
              </p>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-blue-soft/50 p-3 text-[0.65rem] leading-relaxed text-cocoa-soft">
              <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Session key: <code className="font-mono">{STORAGE_KEYS.session}</code>
              </span>
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <RefreshCcw className="h-4 w-4 text-cocoa" />
              <h2 className="font-display text-2xl font-semibold tracking-tight">Demo data</h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-cocoa-soft">
              Reset to the original sample content. These actions only affect this browser.
            </p>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-ink">Menu & sections</p>
                  <p className="text-[0.62rem] text-cocoa-soft">Restore sample products</p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setResetTarget('menu')}
                >
                  Reset
                </Button>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-ink">Orders</p>
                  <p className="text-[0.62rem] text-cocoa-soft">Restore the 5 demo orders</p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setResetTarget('orders')}
                >
                  Reset
                </Button>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-ink">Cart</p>
                  <p className="text-[0.62rem] text-cocoa-soft">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'} currently saved
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setResetTarget('cart')}
                  disabled={itemCount === 0}
                >
                  Empty
                </Button>
              </div>
            </div>

            <Button
              type="button"
              variant="danger"
              className="mt-4 w-full"
              onClick={() => setResetTarget('all')}
            >
              <RefreshCcw className="h-4 w-4" />
              Reset all demo data
            </Button>
          </section>

          <section className="rounded-3xl border border-line bg-cocoa p-5 text-paper sm:p-6">
            <div className="flex items-center gap-2 text-paper/55">
              <Wallet className="h-4 w-4" />
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em]">
                Before launch
              </p>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-paper/70">
              {[
                'Replace every placeholder business detail.',
                'Add the real GCash QR and account name.',
                'Confirm the delivery fee and covered areas.',
                'Set the real cutoff day and pickup windows.',
                'Connect Supabase for real orders and auth.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-butter" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="mt-5 rounded-3xl border border-line bg-paper p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-cocoa" />
          <h2 className="font-display text-2xl font-semibold tracking-tight">Local storage keys</h2>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-cocoa-soft">
          Every piece of demo state lives under these browser keys. Clearing site data removes all of
          it.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(STORAGE_KEYS).map(([name, key]) => (
            <div key={name} className="rounded-xl border border-line bg-cream/50 px-3 py-2.5">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-cocoa-soft">
                {name}
              </p>
              <p className="mt-0.5 break-all font-mono text-[0.65rem] text-ink">{key}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 rounded-xl bg-blue-soft/45 p-3 text-[0.65rem] leading-relaxed text-cocoa-soft">
          Future Supabase touchpoints: catalog tables, order + status history tables, user profiles,
          secure auth, and private payment-proof storage. The current contexts are the seam to
          replace.
        </p>
      </section>

      <ConfirmDialog
        open={Boolean(resetTarget)}
        onOpenChange={(open) => {
          if (!open) setResetTarget(null)
        }}
        title={resetTarget ? resetCopy[resetTarget].title : 'Reset demo data?'}
        description={resetTarget ? resetCopy[resetTarget].description : ''}
        confirmLabel={resetTarget ? resetCopy[resetTarget].confirmLabel : 'Reset'}
        tone="danger"
        onConfirm={() => {
          if (resetTarget) handleReset(resetTarget)
        }}
      />
    </>
  )
}
