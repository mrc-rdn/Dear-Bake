import { useEffect, useState, type FormEvent } from 'react'
import { ImagePlus, Plus, Trash2 } from 'lucide-react'
import type { Category, Product, ProductVariant } from '../../types'
import { imagePresets } from '../../data/seed'
import { cn, makeId } from '../../lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Button } from '../ui/button'
import { Field } from '../ui/field'
import { Input } from '../ui/input'
import { Select } from '../ui/select'
import { Textarea } from '../ui/textarea'

interface ProductFormState {
  name: string
  categoryId: string
  description: string
  story: string
  price: string
  image: string
  tags: string
  prepDays: string
  sortOrder: string
  available: boolean
  featured: boolean
  bestSeller: boolean
  variants: Array<{ id: string; name: string; priceDelta: string }>
}

interface ProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
  categories: Category[]
  onSave: (input: Omit<Product, 'id' | 'slug'>) => void
}

function createFormState(product: Product | null, categories: Category[]): ProductFormState {
  if (product) {
    return {
      name: product.name,
      categoryId: product.categoryId,
      description: product.description,
      story: product.story ?? '',
      price: String(product.price),
      image: product.image,
      tags: product.tags.join(', '),
      prepDays: product.prepDays ? String(product.prepDays) : '',
      sortOrder: String(product.sortOrder),
      available: product.available,
      featured: product.featured,
      bestSeller: product.bestSeller,
      variants: product.variants.map((variant) => ({
        id: variant.id,
        name: variant.name,
        priceDelta: String(variant.priceDelta),
      })),
    }
  }

  return {
    name: '',
    categoryId: categories[0]?.id ?? '',
    description: '',
    story: '',
    price: '',
    image: imagePresets[0]?.url ?? '',
    tags: '',
    prepDays: '',
    sortOrder: '',
    available: true,
    featured: false,
    bestSeller: false,
    variants: [],
  }
}

export function ProductDialog({
  open,
  onOpenChange,
  product,
  categories,
  onSave,
}: ProductDialogProps) {
  const [form, setForm] = useState<ProductFormState>(() => createFormState(product, categories))
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open) {
      setForm(createFormState(product, categories))
      setErrors({})
    }
  }, [categories, open, product])

  const update = <Key extends keyof ProductFormState>(
    key: Key,
    value: ProductFormState[Key],
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const updateVariant = (id: string, patch: Partial<ProductFormState['variants'][number]>) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant) =>
        variant.id === id ? { ...variant, ...patch } : variant,
      ),
    }))
  }

  const addVariant = () => {
    setForm((current) => ({
      ...current,
      variants: [...current.variants, { id: makeId('var'), name: '', priceDelta: '0' }],
    }))
  }

  const removeVariant = (id: string) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.filter((variant) => variant.id !== id),
    }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (form.name.trim().length < 2) nextErrors.name = 'Give the bake a name.'
    if (!form.categoryId) nextErrors.categoryId = 'Choose a section.'
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Add a short description customers will see.'
    }
    const price = Number(form.price)
    if (!Number.isFinite(price) || price <= 0) nextErrors.price = 'Enter a price above zero.'
    if (!form.image.trim()) nextErrors.image = 'Choose a preset or paste an image URL.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const variants: ProductVariant[] = form.variants
      .filter((variant) => variant.name.trim())
      .map((variant) => ({
        id: variant.id || makeId('var'),
        name: variant.name.trim(),
        priceDelta: Number(variant.priceDelta) || 0,
      }))

    const prepDays = Number(form.prepDays)
    const sortOrder = Number(form.sortOrder)

    onSave({
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: form.description.trim(),
      story: form.story.trim() || undefined,
      price,
      image: form.image.trim(),
      gallery: product?.gallery,
      variants,
      available: form.available,
      featured: form.featured,
      bestSeller: form.bestSeller,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      prepDays: Number.isFinite(prepDays) && prepDays > 0 ? prepDays : undefined,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl">
        <DialogHeader>
          <DialogTitle>{product ? 'Edit bake' : 'Add a bake'}</DialogTitle>
          <DialogDescription>
            Changes appear on the storefront immediately. Existing orders keep their original item
            details and prices.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="product-name" error={errors.name} required>
              <Input
                id="product-name"
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="Cinnamon Babka"
              />
            </Field>
            <Field label="Section" htmlFor="product-category" error={errors.categoryId} required>
              <Select
                id="product-category"
                value={form.categoryId}
                onChange={(event) => update('categoryId', event.target.value)}
              >
                {categories.length === 0 ? <option value="">No sections yet</option> : null}
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field
            label="Description"
            htmlFor="product-description"
            error={errors.description}
            hint="Keep it warm and specific. This is what customers read on the menu."
            required
          >
            <Textarea
              id="product-description"
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              rows={3}
              placeholder="Buttery dough twisted with cinnamon sugar…"
            />
          </Field>

          <Field
            label="Story"
            htmlFor="product-story"
            hint="Optional. Shown on the product page."
          >
            <Textarea
              id="product-story"
              value={form.story}
              onChange={(event) => update('story', event.target.value)}
              rows={3}
              placeholder="How this bake came to be…"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price (₱)" htmlFor="product-price" error={errors.price} required>
              <Input
                id="product-price"
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={(event) => update('price', event.target.value)}
                placeholder="480"
              />
            </Field>
            <Field
              label="Sort order"
              htmlFor="product-sort"
              hint="Lower numbers appear first."
            >
              <Input
                id="product-sort"
                type="number"
                min="0"
                step="1"
                value={form.sortOrder}
                onChange={(event) => update('sortOrder', event.target.value)}
                placeholder="Auto"
              />
            </Field>
            <Field
              label="Prep days"
              htmlFor="product-prep"
              hint="Optional lead time."
            >
              <Input
                id="product-prep"
                type="number"
                min="1"
                step="1"
                value={form.prepDays}
                onChange={(event) => update('prepDays', event.target.value)}
                placeholder="1"
              />
            </Field>
          </div>

          <Field
            label="Tags"
            htmlFor="product-tags"
            hint="Comma separated. Example: bestseller, contains dairy"
          >
            <Input
              id="product-tags"
              value={form.tags}
              onChange={(event) => update('tags', event.target.value)}
              placeholder="bestseller, good for sharing"
            />
          </Field>

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-ink">Image</p>
              <span className="inline-flex items-center gap-1 text-[0.65rem] text-cocoa-soft">
                <ImagePlus className="h-3 w-3" />
                Presets are Unsplash placeholders
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
              {imagePresets.map((preset) => {
                const selected = form.image === preset.url
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => update('image', preset.url)}
                    className={cn(
                      'group relative overflow-hidden rounded-xl border-2 transition',
                      selected ? 'border-cocoa' : 'border-transparent hover:border-line',
                    )}
                    aria-pressed={selected}
                    title={preset.label}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="aspect-square w-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-ink/65 px-1 py-1 text-[0.48rem] font-semibold leading-tight text-paper">
                      {preset.label}
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-[6rem_1fr]">
              <div className="overflow-hidden rounded-xl border border-line bg-shell">
                {form.image ? (
                  <img src={form.image} alt="" className="aspect-square w-full object-cover" />
                ) : (
                  <div className="flex aspect-square items-center justify-center text-cocoa-soft">
                    <ImagePlus className="h-5 w-5" />
                  </div>
                )}
              </div>
              <Field
                label="Image URL"
                htmlFor="product-image"
                error={errors.image}
                hint="Use a preset above or paste a hosted image URL."
              >
                <Input
                  id="product-image"
                  value={form.image}
                  onChange={(event) => update('image', event.target.value)}
                  placeholder="https://…"
                />
              </Field>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-shell/35 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-ink">Variants</p>
                <p className="text-xs text-cocoa-soft">
                  Sizes or flavours. The price delta is added to the base price.
                </p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={addVariant}>
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>
            {form.variants.length > 0 ? (
              <div className="mt-3 space-y-2">
                {form.variants.map((variant) => (
                  <div key={variant.id} className="grid gap-2 sm:grid-cols-[1fr_8rem_auto]">
                    <Input
                      value={variant.name}
                      onChange={(event) => updateVariant(variant.id, { name: event.target.value })}
                      placeholder="8-inch"
                      aria-label="Variant name"
                    />
                    <Input
                      type="number"
                      step="1"
                      value={variant.priceDelta}
                      onChange={(event) =>
                        updateVariant(variant.id, { priceDelta: event.target.value })
                      }
                      placeholder="+0"
                      aria-label="Variant price delta"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeVariant(variant.id)}
                      aria-label="Remove variant"
                    >
                      <Trash2 className="h-4 w-4 text-danger" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-cocoa-soft">
                No variants. Customers will order the base item.
              </p>
            )}
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {[
              {
                key: 'available' as const,
                label: 'Available',
                hint: 'Shows on the storefront',
              },
              {
                key: 'featured' as const,
                label: 'Featured',
                hint: 'Home page favourite',
              },
              {
                key: 'bestSeller' as const,
                label: 'Bestseller',
                hint: 'Highlighted on the card',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-paper px-3 py-2.5"
              >
                <input
                  type="checkbox"
                  checked={form[item.key]}
                  onChange={(event) => update(item.key, event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-line text-cocoa accent-[#5A4033]"
                />
                <span>
                  <span className="block text-xs font-semibold text-ink">{item.label}</span>
                  <span className="block text-[0.62rem] text-cocoa-soft">{item.hint}</span>
                </span>
              </label>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{product ? 'Save changes' : 'Add to menu'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
