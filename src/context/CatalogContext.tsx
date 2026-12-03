import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Catalog, Category, Product, ProductVariant } from '../types'
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage'
import { makeId, slugify } from '../lib/utils'
import { seedCategories, seedProducts } from '../data/seed'

interface CatalogContextValue {
  categories: Category[]
  products: Product[]
  getCategory: (id: string) => Category | undefined
  getProductBySlug: (slug: string) => Product | undefined
  addCategory: (input: { name: string; description: string }) => Category
  updateCategory: (id: string, input: { name: string; description: string }) => void
  deleteCategory: (id: string) => { ok: boolean; error?: string }
  moveCategory: (id: string, direction: 'up' | 'down') => void
  addProduct: (input: Omit<Product, 'id' | 'slug'>) => Product
  updateProduct: (id: string, input: Partial<Omit<Product, 'id'>>) => void
  deleteProduct: (id: string) => void
  resetCatalog: () => void
}

const CatalogContext = createContext<CatalogContextValue | null>(null)

const initialCatalog: Catalog = {
  categories: seedCategories,
  products: seedProducts,
}

function loadCatalog(): Catalog {
  const stored = readStorage<Catalog | null>(STORAGE_KEYS.catalog, null)
  if (stored && Array.isArray(stored.categories) && Array.isArray(stored.products)) {
    return stored
  }
  return initialCatalog
}

function uniqueSlug(base: string, existing: string[]) {
  const root = slugify(base) || 'item'
  if (!existing.includes(root)) return root
  let index = 2
  while (existing.includes(`${root}-${index}`)) index += 1
  return `${root}-${index}`
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>(() => loadCatalog())

  const commit = useCallback((next: Catalog) => {
    setCatalog(next)
    writeStorage(STORAGE_KEYS.catalog, next)
  }, [])

  const getCategory = useCallback(
    (id: string) => catalog.categories.find((category) => category.id === id),
    [catalog.categories],
  )

  const getProductBySlug = useCallback(
    (slug: string) => catalog.products.find((product) => product.slug === slug),
    [catalog.products],
  )

  const addCategory = useCallback(
    (input: { name: string; description: string }) => {
      const slug = uniqueSlug(
        input.name,
        catalog.categories.map((category) => category.slug),
      )
      const category: Category = {
        id: makeId('cat'),
        name: input.name.trim(),
        slug,
        description: input.description.trim(),
        sortOrder: catalog.categories.length
          ? Math.max(...catalog.categories.map((item) => item.sortOrder)) + 1
          : 1,
      }
      commit({ ...catalog, categories: [...catalog.categories, category] })
      return category
    },
    [catalog, commit],
  )

  const updateCategory = useCallback(
    (id: string, input: { name: string; description: string }) => {
      commit({
        ...catalog,
        categories: catalog.categories.map((category) =>
          category.id === id
            ? {
                ...category,
                name: input.name.trim(),
                description: input.description.trim(),
                slug: uniqueSlug(
                  input.name,
                  catalog.categories
                    .filter((item) => item.id !== id)
                    .map((item) => item.slug),
                ),
              }
            : category,
        ),
      })
    },
    [catalog, commit],
  )

  const deleteCategory = useCallback(
    (id: string) => {
      const productsInCategory = catalog.products.filter((product) => product.categoryId === id)
      if (productsInCategory.length > 0) {
        return {
          ok: false,
          error: `Move or delete the ${productsInCategory.length} item(s) in this section first.`,
        }
      }
      commit({
        ...catalog,
        categories: catalog.categories.filter((category) => category.id !== id),
      })
      return { ok: true }
    },
    [catalog, commit],
  )

  const moveCategory = useCallback(
    (id: string, direction: 'up' | 'down') => {
      const sorted = [...catalog.categories].sort((a, b) => a.sortOrder - b.sortOrder)
      const index = sorted.findIndex((category) => category.id === id)
      const swapIndex = direction === 'up' ? index - 1 : index + 1
      if (index < 0 || swapIndex < 0 || swapIndex >= sorted.length) return
      const current = sorted[index]
      const neighbor = sorted[swapIndex]
      const currentOrder = current.sortOrder
      const neighborOrder = neighbor.sortOrder
      commit({
        ...catalog,
        categories: catalog.categories.map((category) => {
          if (category.id === current.id) return { ...category, sortOrder: neighborOrder }
          if (category.id === neighbor.id) return { ...category, sortOrder: currentOrder }
          return category
        }),
      })
    },
    [catalog, commit],
  )

  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'slug'>) => {
      const product: Product = {
        ...input,
        id: makeId('prod'),
        slug: uniqueSlug(
          input.name,
          catalog.products.map((item) => item.slug),
        ),
        variants: input.variants.map<ProductVariant>((variant) => ({
          ...variant,
          id: variant.id || makeId('var'),
        })),
      }
      commit({ ...catalog, products: [...catalog.products, product] })
      return product
    },
    [catalog, commit],
  )

  const updateProduct = useCallback(
    (id: string, input: Partial<Omit<Product, 'id'>>) => {
      commit({
        ...catalog,
        products: catalog.products.map((product) => {
          if (product.id !== id) return product
          const nextName = input.name ?? product.name
          return {
            ...product,
            ...input,
            name: nextName,
            slug:
              input.name && input.name !== product.name
                ? uniqueSlug(
                    input.name,
                    catalog.products
                      .filter((item) => item.id !== id)
                      .map((item) => item.slug),
                  )
                : product.slug,
          }
        }),
      })
    },
    [catalog, commit],
  )

  const deleteProduct = useCallback(
    (id: string) => {
      commit({ ...catalog, products: catalog.products.filter((product) => product.id !== id) })
    },
    [catalog, commit],
  )

  const resetCatalog = useCallback(() => {
    commit(initialCatalog)
  }, [commit])

  const value = useMemo(
    () => ({
      categories: [...catalog.categories].sort((a, b) => a.sortOrder - b.sortOrder),
      products: [...catalog.products].sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
        return a.name.localeCompare(b.name)
      }),
      getCategory,
      getProductBySlug,
      addCategory,
      updateCategory,
      deleteCategory,
      moveCategory,
      addProduct,
      updateProduct,
      deleteProduct,
      resetCatalog,
    }),
    [
      addCategory,
      addProduct,
      catalog.categories,
      catalog.products,
      deleteCategory,
      deleteProduct,
      getCategory,
      getProductBySlug,
      moveCategory,
      resetCatalog,
      updateCategory,
      updateProduct,
    ],
  )

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('useCatalog must be used within CatalogProvider')
  return context
}
