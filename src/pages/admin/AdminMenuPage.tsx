import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Eye,
  EyeOff,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import type { Category, Product } from '../../types'
import { useCatalog } from '../../context/CatalogContext'
import { useToast } from '../../context/ToastContext'
import { formatPHP } from '../../lib/utils'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Input } from '../../components/ui/input'
import { Select } from '../../components/ui/select'
import { ProductDialog } from '../../components/admin/ProductDialog'
import { CategoryDialog } from '../../components/admin/CategoryDialog'
import { ConfirmDialog } from '../../components/admin/ConfirmDialog'

type AvailabilityFilter = 'all' | 'available' | 'soldout'

export function AdminMenuPage() {
  const {
    categories,
    products,
    addCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useCatalog()
  const { toast } = useToast()

  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [availability, setAvailability] = useState<AvailabilityFilter>('all')
  const [productDialogOpen, setProductDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [deleteProductTarget, setDeleteProductTarget] = useState<Product | null>(null)
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<Category | null>(null)

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'all' || product.categoryId === activeCategory
      const matchesAvailability =
        availability === 'all' ||
        (availability === 'available' ? product.available : !product.available)
      const matchesQuery =
        !normalized ||
        product.name.toLowerCase().includes(normalized) ||
        product.description.toLowerCase().includes(normalized) ||
        product.tags.some((tag) => tag.toLowerCase().includes(normalized))
      return matchesCategory && matchesAvailability && matchesQuery
    })
  }, [activeCategory, availability, products, query])

  const openAddProduct = () => {
    setEditingProduct(null)
    setProductDialogOpen(true)
  }

  const openEditProduct = (product: Product) => {
    setEditingProduct(product)
    setProductDialogOpen(true)
  }

  const openAddCategory = () => {
    setEditingCategory(null)
    setCategoryDialogOpen(true)
  }

  const openEditCategory = (category: Category) => {
    setEditingCategory(category)
    setCategoryDialogOpen(true)
  }

  const handleProductSave = (input: Omit<Product, 'id' | 'slug'>) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, {
        ...input,
        sortOrder: input.sortOrder || editingProduct.sortOrder,
      })
      toast(`${input.name} updated.`, 'success')
      return
    }
    const nextSortOrder = products.length
      ? Math.max(...products.map((product) => product.sortOrder)) + 1
      : 1
    addProduct({ ...input, sortOrder: input.sortOrder || nextSortOrder })
    toast(`${input.name} added to the menu.`, 'success')
  }

  const handleCategorySave = (input: { name: string; description: string }) => {
    if (editingCategory) {
      updateCategory(editingCategory.id, input)
      toast(`${input.name} updated.`, 'success')
      return
    }
    addCategory(input)
    toast(`${input.name} added.`, 'success')
  }

  const handleDeleteCategory = (category: Category) => {
    const result = deleteCategory(category.id)
    if (!result.ok) {
      toast(result.error ?? 'Unable to delete the section.', 'error')
      return
    }
    if (activeCategory === category.id) setActiveCategory('all')
    toast(`${category.name} deleted.`, 'success')
  }

  const soldOutCount = products.filter((product) => !product.available).length

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Menu studio</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
            Set the table.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cocoa-soft">
            Add sections and bakes, change prices, manage variants, or mark something sold out.
            Changes are saved in this browser and appear on the storefront right away.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={openAddCategory}>
            <Layers className="h-4 w-4" />
            Add section
          </Button>
          <Button type="button" onClick={openAddProduct}>
            <Plus className="h-4 w-4" />
            Add bake
          </Button>
        </div>
      </div>

      <div className="mt-7 grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
        <section className="rounded-3xl border border-line bg-paper p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Sections</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight">
                {categories.length} {categories.length === 1 ? 'section' : 'sections'}
              </h2>
            </div>
            <Badge variant="outline">{products.length} bakes</Badge>
          </div>

          <div className="mt-4 space-y-2">
            {categories.map((category, index) => {
              const count = products.filter((product) => product.categoryId === category.id).length
              return (
                <div
                  key={category.id}
                  className="rounded-2xl border border-line bg-cream/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{category.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-[0.68rem] leading-relaxed text-cocoa-soft">
                        {category.description || 'No description yet.'}
                      </p>
                      <p className="mt-1.5 text-[0.62rem] font-medium uppercase tracking-[0.1em] text-cocoa-soft">
                        {count} {count === 1 ? 'bake' : 'bakes'} · order {category.sortOrder}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => moveCategory(category.id, 'up')}
                        disabled={index === 0}
                        className="rounded-lg p-1.5 text-cocoa-soft transition hover:bg-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Move ${category.name} up`}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveCategory(category.id, 'down')}
                        disabled={index === categories.length - 1}
                        className="rounded-lg p-1.5 text-cocoa-soft transition hover:bg-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Move ${category.name} down`}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2 border-t border-line/70 pt-2.5">
                    <button
                      type="button"
                      onClick={() => openEditCategory(category)}
                      className="inline-flex items-center gap-1 text-[0.65rem] font-semibold text-cocoa transition hover:text-ink"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCategory(category.id)}
                      className="inline-flex items-center gap-1 text-[0.65rem] font-semibold text-cocoa transition hover:text-ink"
                    >
                      <UtensilsCrossed className="h-3 w-3" />
                      View bakes
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCategoryTarget(category)}
                      className="ml-auto inline-flex items-center gap-1 text-[0.65rem] font-semibold text-danger/80 transition hover:text-danger"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {categories.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line p-6 text-center text-xs text-cocoa-soft">
              No sections yet. Add one before adding bakes.
            </div>
          ) : null}

          <p className="mt-4 rounded-xl bg-blue-soft/45 p-3 text-[0.65rem] leading-relaxed text-cocoa-soft">
            A section cannot be deleted while it still contains bakes. Move or delete those first.
          </p>
        </section>

        <section>
          <div className="rounded-3xl border border-line bg-paper p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search bakes or tags"
                  className="pl-10 pr-10"
                  aria-label="Search bakes"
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
              <div className="grid grid-cols-2 gap-2 sm:w-[22rem]">
                <Select
                  value={activeCategory}
                  onChange={(event) => setActiveCategory(event.target.value)}
                  aria-label="Filter by section"
                >
                  <option value="all">All sections</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
                <Select
                  value={availability}
                  onChange={(event) =>
                    setAvailability(event.target.value as AvailabilityFilter)
                  }
                  aria-label="Filter by availability"
                >
                  <option value="all">All availability</option>
                  <option value="available">Available</option>
                  <option value="soldout">Sold out</option>
                </Select>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-cocoa-soft">
              <span>
                Showing{' '}
                <strong className="font-semibold text-cocoa">{filteredProducts.length}</strong> of{' '}
                {products.length} bakes
              </span>
              <span>
                {soldOutCount} sold out{' '}
                {soldOutCount === 0 ? '· menu fully available' : '· hidden from ordering'}
              </span>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {filteredProducts.map((product) => {
                const category = categories.find((item) => item.id === product.categoryId)
                return (
                  <article
                    key={product.id}
                    className="flex gap-3 rounded-2xl border border-line bg-paper p-3.5"
                  >
                    <img
                      src={product.image}
                      alt=""
                      className="image-warm h-24 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
                          <p className="text-[0.65rem] text-cocoa-soft">
                            {category?.name ?? 'Uncategorised'}
                          </p>
                        </div>
                        <p className="shrink-0 font-display text-lg font-semibold text-ink">
                          {formatPHP(product.price)}
                        </p>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[0.65rem] leading-relaxed text-cocoa-soft">
                        {product.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <Badge variant={product.available ? 'success' : 'neutral'}>
                          {product.available ? 'Available' : 'Sold out'}
                        </Badge>
                        {product.bestSeller ? <Badge variant="blush">Bestseller</Badge> : null}
                        {product.featured ? <Badge variant="info">Featured</Badge> : null}
                        {product.variants.length > 0 ? (
                          <Badge variant="outline">{product.variants.length} variants</Badge>
                        ) : null}
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateProduct(product.id, { available: !product.available })
                          }
                          className="inline-flex items-center gap-1 text-[0.65rem] font-semibold text-cocoa transition hover:text-ink"
                        >
                          {product.available ? (
                            <EyeOff className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                          {product.available ? 'Mark sold out' : 'Mark available'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditProduct(product)}
                          className="inline-flex items-center gap-1 text-[0.65rem] font-semibold text-cocoa transition hover:text-ink"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteProductTarget(product)}
                          className="ml-auto inline-flex items-center gap-1 text-[0.65rem] font-semibold text-danger/80 transition hover:text-danger"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-3xl border border-dashed border-line bg-paper/60 px-6 py-14 text-center">
              <UtensilsCrossed className="mx-auto h-7 w-7 text-cocoa-soft" />
              <h3 className="mt-3 font-display text-2xl font-semibold">No bakes here</h3>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-cocoa-soft">
                Try a different search or section, or add a new bake to this week’s menu.
              </p>
              <Button type="button" className="mt-4" onClick={openAddProduct}>
                <Plus className="h-4 w-4" />
                Add a bake
              </Button>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-shell/40 p-3.5 text-xs text-cocoa-soft">
            <p>Want to see the customer side after editing?</p>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 font-semibold text-cocoa hover:underline"
            >
              Open the menu
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>

      <ProductDialog
        open={productDialogOpen}
        onOpenChange={setProductDialogOpen}
        product={editingProduct}
        categories={categories}
        onSave={handleProductSave}
      />

      <CategoryDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        category={editingCategory}
        onSave={handleCategorySave}
      />

      <ConfirmDialog
        open={Boolean(deleteProductTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteProductTarget(null)
        }}
        title={`Delete ${deleteProductTarget?.name ?? 'this bake'}?`}
        description="This removes it from the menu immediately. Past orders keep their item snapshots."
        confirmLabel="Delete bake"
        tone="danger"
        onConfirm={() => {
          if (!deleteProductTarget) return
          deleteProduct(deleteProductTarget.id)
          toast(`${deleteProductTarget.name} deleted.`, 'success')
          setDeleteProductTarget(null)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteCategoryTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteCategoryTarget(null)
        }}
        title={`Delete ${deleteCategoryTarget?.name ?? 'this section'}?`}
        description="Sections with bakes cannot be deleted. Move or delete the bakes first."
        confirmLabel="Delete section"
        tone="danger"
        onConfirm={() => {
          if (!deleteCategoryTarget) return
          handleDeleteCategory(deleteCategoryTarget)
          setDeleteCategoryTarget(null)
        }}
      />
    </>
  )
}
