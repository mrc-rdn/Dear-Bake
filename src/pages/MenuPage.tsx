import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Search, SearchX, ShoppingBag, X } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { business } from '../data/business'
import { formatBakeDate, formatCutoff, getOrderingWindow } from '../lib/schedule'
import { cn } from '../lib/utils'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'
import { ProductCard } from '../components/products/ProductCard'
import { EmptyState } from '../components/shared/EmptyState'
import { Reveal } from '../components/shared/Reveal'

export function MenuPage() {
  const { categories, products } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const { bakeDate, cutoffDate } = getOrderingWindow()
  const activeSlug = searchParams.get('category') ?? 'all'
  const activeCategory = categories.find((category) => category.slug === activeSlug)

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = !activeCategory || product.categoryId === activeCategory.id
      const matchesSearch =
        !normalized ||
        product.name.toLowerCase().includes(normalized) ||
        product.description.toLowerCase().includes(normalized) ||
        product.tags.some((tag) => tag.toLowerCase().includes(normalized))
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, products, query])

  const selectCategory = (slug: string) => {
    if (slug === 'all') {
      setSearchParams({})
      return
    }
    setSearchParams({ category: slug })
  }

  return (
    <>
      {/* Page header */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-8xl px-4 pb-10 pt-12 sm:px-6 lg:px-10 lg:pb-14 lg:pt-16">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <p className="eyebrow">Our Products</p>
                <Badge variant="outline">Pre-order menu</Badge>
              </div>
              <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.96] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                What we bake.
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-cocoa-soft">
                Pick what you want, then choose pickup or delivery at checkout.
                No account needed.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-paper px-5 py-4">
              <p className="text-base font-semibold text-ink">
                Next bake: {formatBakeDate(bakeDate)}
              </p>
              <p className="mt-1 text-sm text-cocoa-soft">
                Order by {formatCutoff(cutoffDate)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">

          {/* Category filters + search */}
          <div className="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => selectCategory('all')}
                className={cn(
                  'shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition',
                  activeSlug === 'all'
                    ? 'border-cocoa bg-cocoa text-paper'
                    : 'border-line bg-paper text-cocoa-soft hover:border-cocoa/35 hover:text-ink',
                )}
              >
                All products
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => selectCategory(category.slug)}
                  className={cn(
                    'shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition',
                    activeSlug === category.slug
                      ? 'border-cocoa bg-cocoa text-paper'
                      : 'border-line bg-paper text-cocoa-soft hover:border-cocoa/35 hover:text-ink',
                  )}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-cocoa-soft" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products"
                className="pl-11 pr-10 text-base"
                aria-label="Search products"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-cocoa-soft transition hover:bg-shell hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>

          {activeCategory ? (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-cocoa-soft">
              {activeCategory.description}
            </p>
          ) : null}

          {/* Results count + cart link */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-cocoa-soft">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
              {activeCategory ? ` in ${activeCategory.name}` : ''}
            </p>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cocoa hover:underline"
            >
              <ShoppingBag className="h-4 w-4" />
              View Cart
            </Link>
          </div>

          {/* Product grid */}
          {filteredProducts.length > 0 ? (
            <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product, index) => (
                <Reveal key={product.id} delay={Math.min(index, 5) * 45}>
                  <ProductCard
                    product={product}
                    category={categories.find((category) => category.id === product.categoryId)}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                icon={SearchX}
                title="No products found"
                description="Try a different search or browse another category."
                action={
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setQuery('')
                      setSearchParams({})
                    }}
                  >
                    Show all products
                  </Button>
                }
              />
            </div>
          )}

          {/* Dearie Box upsell */}
          <div className="mt-16 flex flex-col gap-5 rounded-3xl border border-line bg-shell/45 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="eyebrow">Not sure what to pick?</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                Let Joyce choose for you.
              </h2>
              <p className="mt-2 max-w-lg text-base leading-relaxed text-cocoa-soft">
                The Dearie Box is a curated mix of the week's best bakes. It changes with the
                season, so no two boxes are exactly the same.
              </p>
            </div>
            <Button asChild size="lg" className="h-12 shrink-0 px-6 text-base">
              <Link to="/menu/the-dearie-box">
                See the Dearie Box
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="border-t border-line bg-paper">
        <div className="mx-auto flex max-w-8xl flex-col gap-2 px-4 py-5 text-sm text-cocoa-soft sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>
            {business.name} bakes in small batches. Prices and availability are updated each week.
          </p>
          <p className="font-medium text-cocoa">Pickup &amp; local delivery available.</p>
        </div>
      </div>
    </>
  )
}
