import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Copy,
  PackageCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { business } from '../data/business'
import { formatBakeDate, formatCutoff, getOrderingWindow } from '../lib/schedule'
import { cn, formatPHP } from '../lib/utils'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { QuantityStepper } from '../components/shared/QuantityStepper'
import { ProductCard } from '../components/products/ProductCard'
import { EmptyState } from '../components/shared/EmptyState'

export function ProductPage() {
  const { slug } = useParams()
  const { products, categories, getProductBySlug } = useCatalog()
  const { addItem } = useCart()
  const { toast } = useToast()
  const product = slug ? getProductBySlug(slug) : undefined
  const category = product ? categories.find((item) => item.id === product.categoryId) : undefined
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    product?.variants[0]?.id,
  )
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(product?.image)
  const { bakeDate, cutoffDate } = getOrderingWindow()

  useEffect(() => {
    setSelectedVariantId(product?.variants[0]?.id)
    setQuantity(1)
    setActiveImage(product?.image)
  }, [product?.id, product?.image, product?.variants])

  if (!product) {
    return (
      <div className="mx-auto max-w-8xl px-4 py-20 sm:px-6 lg:px-10">
        <EmptyState
          icon={ShoppingBag}
          title="That bake isn’t on the menu"
          description="It may have sold out or been removed. The rest of this week’s menu is still waiting."
          action={
            <Button asChild>
              <Link to="/menu">Back to the menu</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const selectedVariant = product.variants.find((variant) => variant.id === selectedVariantId)
  const unitPrice = product.price + (selectedVariant?.priceDelta ?? 0)
  const gallery = [product.image, ...(product.gallery ?? [])].filter(
    (image, index, list) => list.indexOf(image) === index,
  )
  const related = products
    .filter(
      (item) =>
        item.categoryId === product.categoryId && item.id !== product.id && item.available,
    )
    .slice(0, 3)

  const handleAdd = () => {
    if (!product.available) return
    addItem(product, selectedVariant, quantity)
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast('Link copied. Send it to a fellow Dearie.', 'success')
    } catch {
      toast('Couldn’t copy the link. You can copy it from the address bar.', 'error')
    }
  }

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-8xl px-4 py-5 sm:px-6 lg:px-10">
          <nav className="flex flex-wrap items-center gap-2 text-sm text-cocoa-soft" aria-label="Breadcrumb">
            <Link to="/menu" className="inline-flex items-center gap-1.5 transition hover:text-ink">
              <ArrowLeft className="h-4 w-4" />
              Products
            </Link>
            <span className="text-cocoa-soft/40">/</span>
            {category ? (
              <>
                <Link
                  to={`/menu?category=${category.slug}`}
                  className="transition hover:text-ink"
                >
                  {category.name}
                </Link>
                <span className="text-cocoa-soft/40">/</span>
              </>
            ) : null}
            <span className="text-cocoa">{product.name}</span>
          </nav>
        </div>
      </section>

      <section className="py-8 lg:py-14">
        <div className="mx-auto grid max-w-8xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-10">
          <div>
            <div className="overflow-hidden rounded-[2rem] border border-line bg-shell">
              <img
                src={activeImage}
                alt={product.name}
                className="image-warm aspect-[4/5] w-full object-cover"
              />
            </div>
            {gallery.length > 1 ? (
              <div className="mt-3 flex gap-3">
                {gallery.map((image) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setActiveImage(image)}
                    className={cn(
                      'overflow-hidden rounded-xl border-2 bg-shell transition',
                      activeImage === image ? 'border-cocoa' : 'border-transparent opacity-70 hover:opacity-100',
                    )}
                    aria-label={`View ${product.name} image`}
                  >
                    <img src={image} alt="" className="image-warm h-20 w-20 object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <p className="eyebrow">{category?.name ?? 'DearBake'}</p>
              {product.bestSeller ? <Badge variant="blush">Dearie favorite</Badge> : null}
              {!product.available ? <Badge variant="neutral">Sold out</Badge> : null}
            </div>
            <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl">
              {product.name}
            </h1>
            <p className="mt-4 font-display text-3xl font-semibold text-cocoa">
              {formatPHP(unitPrice)}
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cocoa-soft">
              {product.description}
            </p>

            {product.story ? (
              <div className="mt-6 border-l-2 border-blush pl-4">
                <p className="text-sm leading-relaxed text-cocoa-soft">{product.story}</p>
              </div>
            ) : null}

            {product.variants.length > 0 ? (
              <div className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
                  Choose an option
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === selectedVariantId
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={cn(
                          'rounded-full border px-4 py-2.5 text-sm font-medium transition',
                          selected
                            ? 'border-cocoa bg-cocoa text-paper'
                            : 'border-line bg-paper text-cocoa hover:border-cocoa/40',
                        )}
                      >
                        {variant.name}
                        {variant.priceDelta !== 0 ? (
                          <span className={cn('ml-1.5 text-xs', selected ? 'text-paper/65' : 'text-cocoa-soft')}>
                            {variant.priceDelta > 0 ? '+' : '−'}
                            {formatPHP(Math.abs(variant.priceDelta))}
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <QuantityStepper value={quantity} onChange={setQuantity} max={20} />
              <Button
                type="button"
                size="lg"
                onClick={handleAdd}
                disabled={!product.available}
                className="h-14 flex-1 text-base font-semibold sm:flex-none"
              >
                <ShoppingBag className="h-5 w-5" />
                {product.available ? 'Add to Cart' : 'Sold out this week'}
              </Button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-cocoa-soft">
              {product.available
                ? 'Pre-order only. Add to cart, then choose pickup or delivery at checkout. No account needed.'
                : 'This item is unavailable for the next batch. Check the menu for something similar.'}
            </p>

            <div className="mt-8 grid gap-3 rounded-2xl border border-line bg-paper p-5 sm:grid-cols-2">
              <div className="flex gap-3">
                <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
                <div>
                  <p className="text-sm font-semibold text-ink">Next bake</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-cocoa-soft">
                    {formatBakeDate(bakeDate)}
                    <br />
                    Order by {formatCutoff(cutoffDate)}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
                <div>
                  <p className="text-sm font-semibold text-ink">Pickup</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-cocoa-soft">
                    {business.pickupSchedule}
                    <br />
                    {business.pickupAddress}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-cocoa" />
                <div>
                  <p className="text-sm font-semibold text-ink">Delivery</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-cocoa-soft">
                    {business.deliverySchedule}
                    <br />
                    Local areas only. Fee confirmed at checkout.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                <div>
                  <p className="text-sm font-semibold text-ink">Baked to order</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-cocoa-soft">
                    Made fresh on bake day. Nothing is pre-made or reheated.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-cocoa-soft">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 font-medium transition hover:text-ink"
              >
                <Copy className="h-4 w-4" />
                Copy link
              </button>
              <span className="h-1 w-1 rounded-full bg-cocoa-soft/40" />
              <Link to="/track" className="font-medium transition hover:text-ink">
                Already ordered? Track it here
              </Link>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="border-t border-line bg-paper py-14 lg:py-20">
          <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">More from this section</p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
                  You might also like.
                </h2>
              </div>
              <Link to="/menu" className="hidden text-sm font-semibold text-cocoa hover:underline sm:block">
                Full menu →
              </Link>
            </div>
            <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  category={categories.find((categoryItem) => categoryItem.id === item.categoryId)}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
