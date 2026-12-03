import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import type { Category, Product } from '../../types'
import { formatPHP } from '../../lib/utils'
import { Badge } from '../ui/badge'
import { useCart } from '../../context/CartContext'

interface ProductCardProps {
  product: Product
  category?: Category
}

export function ProductCard({ product, category }: ProductCardProps) {
  const { addItem } = useCart()

  const handleQuickAdd = (e: React.MouseEvent) => {
    // Don't navigate to product page when tapping Add to Cart
    e.preventDefault()
    e.stopPropagation()
    if (!product.available) return
    // If product has variants, go to product page instead
    if (product.variants.length > 0) {
      window.location.href = `/menu/${product.slug}`
      return
    }
    addItem(product)
  }

  return (
    <div className="group flex flex-col">
      {/* Image */}
      <Link to={`/menu/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-shell">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="image-warm h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Sold out overlay */}
        {!product.available ? (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/40">
            <span className="rounded-full bg-paper px-4 py-2 text-sm font-semibold uppercase tracking-wide text-ink">
              Sold out
            </span>
          </div>
        ) : null}

        {/* Best seller badge */}
        {product.bestSeller && product.available ? (
          <Badge variant="cocoa" className="absolute left-3 top-3">
            Best seller
          </Badge>
        ) : null}

        {/* Quick add button — visible on hover (desktop) or always visible (mobile) */}
        {product.available ? (
          <div className="absolute inset-x-3 bottom-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:inset-x-4 sm:bottom-4">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-paper py-3 text-sm font-semibold text-ink shadow-lift transition hover:bg-cocoa hover:text-paper"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.variants.length > 0 ? 'Choose options' : 'Add to Cart'}
            </button>
          </div>
        ) : null}
      </Link>

      {/* Info */}
      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">{category?.name ?? 'DearBake'}</p>
            <Link to={`/menu/${product.slug}`}>
              <h3 className="mt-1 font-display text-xl font-semibold leading-snug tracking-tight text-ink transition hover:text-cocoa">
                {product.name}
              </h3>
            </Link>
          </div>
          <p className="shrink-0 pt-6 text-base font-bold tabular-nums text-cocoa">
            {formatPHP(product.price)}
          </p>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-cocoa-soft">
          {product.description}
        </p>

        {/* Mobile Add to Cart — always visible on small screens */}
        {product.available ? (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-line bg-paper py-3 text-sm font-semibold text-ink transition hover:border-cocoa hover:bg-cocoa hover:text-paper sm:hidden"
          >
            <ShoppingBag className="h-4 w-4" />
            {product.variants.length > 0 ? 'Choose options' : 'Add to Cart'}
          </button>
        ) : (
          <span className="mt-4 block rounded-xl border border-line bg-shell/50 py-3 text-center text-sm font-medium text-cocoa-soft sm:hidden">
            Currently unavailable
          </span>
        )}
      </div>
    </div>
  )
}
