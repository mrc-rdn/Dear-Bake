import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Info, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useCatalog } from '../context/CatalogContext'
import { formatBakeDate, formatCutoff, getOrderingWindow } from '../lib/schedule'
import { formatPHP, pluralize } from '../lib/utils'
import { Button } from '../components/ui/button'
import { QuantityStepper } from '../components/shared/QuantityStepper'
import { OrderSummary } from '../components/shared/OrderSummary'
import { EmptyState } from '../components/shared/EmptyState'

export function CartPage() {
  const { items, itemCount, subtotal, updateQuantity, removeItem } = useCart()
  const { products } = useCatalog()
  const { bakeDate, cutoffDate } = getOrderingWindow()

  const slugForProductId = (productId: string) =>
    products.find((p) => p.id === productId)?.slug ?? undefined

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-8xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Browse our products and add something to your cart. No account needed to order."
            action={
              <Button asChild size="lg" className="h-12 px-8 text-base">
                <Link to="/menu">
                  Browse products
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            }
          />
        </div>
      </div>
    )
  }

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-8xl px-4 pb-8 pt-10 sm:px-6 lg:px-10 lg:pb-10 lg:pt-14">
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-sm font-medium text-cocoa-soft transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue shopping
          </Link>
          <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Your cart</p>
              <h1 className="mt-2 font-display text-5xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">
                Your Cart.
              </h1>
            </div>
            <p className="text-base text-cocoa-soft">
              {itemCount} {pluralize(itemCount, 'item')} &mdash; {formatBakeDate(bakeDate)} bake
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="mx-auto grid max-w-8xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start lg:gap-12 lg:px-10">

          {/* Line items */}
          <div>
            <div className="divide-y divide-line border-y border-line">
              {items.map((item) => {
                const slug = slugForProductId(item.productId)
                const productHref = slug ? `/menu/${slug}` : '/menu'
                return (
                  <div key={item.id} className="flex gap-4 py-6 sm:gap-5">
                    <Link to={productHref} className="shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="image-warm h-24 w-20 rounded-xl object-cover sm:h-28 sm:w-24"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <Link
                          to={productHref}
                          className="font-display text-xl font-semibold leading-snug tracking-tight text-ink hover:text-cocoa"
                        >
                          {item.name}
                        </Link>
                        {item.variantName ? (
                          <p className="mt-0.5 text-sm text-cocoa-soft">{item.variantName}</p>
                        ) : null}
                        <p className="mt-1 text-sm text-cocoa-soft">
                          {formatPHP(item.unitPrice)} each
                        </p>
                        <div className="mt-3 flex items-center gap-4">
                          <QuantityStepper
                            value={item.quantity}
                            onChange={(value) => updateQuantity(item.id, value)}
                            compact
                          />
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-cocoa-soft transition hover:text-danger"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className="shrink-0 text-base font-bold tabular-nums text-cocoa sm:pt-1">
                        {formatPHP(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-blue-soft/55 p-4">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
              <p className="text-sm leading-relaxed text-cocoa-soft">
                Order by{' '}
                <strong className="font-semibold text-cocoa">{formatCutoff(cutoffDate)}</strong>.
                GCash payments are verified manually by Joyce before your order is confirmed.
              </p>
            </div>
          </div>

          {/* Summary sidebar */}
          <div className="lg:sticky lg:top-28">
            <OrderSummary
              items={items}
              subtotal={subtotal}
              total={subtotal}
              note="Pickup is free. Delivery fee is added at checkout."
              footer={
                <>
                  <Button asChild size="lg" className="h-14 w-full text-base font-semibold">
                    <Link to="/checkout">
                      Continue to Checkout
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  </Button>
                  <Link
                    to="/menu"
                    className="mt-3 block text-center text-sm font-medium text-cocoa-soft transition hover:text-ink"
                  >
                    Add more items
                  </Link>
                </>
              }
            />
          </div>
        </div>
      </section>
    </>
  )
}
