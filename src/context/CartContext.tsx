import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CartItem, Product, ProductVariant } from '../types'
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage'
import { useToast } from './ToastContext'

interface CartContextValue {
  items: CartItem[]
  itemCount: number
  subtotal: number
  addItem: (product: Product, variant?: ProductVariant, quantity?: number) => void
  updateQuantity: (id: string, quantity: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, []),
  )
  const { toast } = useToast()

  const commit = useCallback((next: CartItem[]) => {
    setItems(next)
    writeStorage(STORAGE_KEYS.cart, next)
  }, [])

  const addItem = useCallback(
    (product: Product, variant?: ProductVariant, quantity = 1) => {
      const id = variant ? `${product.id}--${variant.id}` : product.id
      const existing = items.find((item) => item.id === id)
      const unitPrice = product.price + (variant?.priceDelta ?? 0)
      if (existing) {
        commit(
          items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
              : item,
          ),
        )
      } else {
        commit([
          ...items,
          {
            id,
            productId: product.id,
            variantId: variant?.id,
            name: product.name,
            variantName: variant?.name,
            unitPrice,
            quantity: Math.min(99, Math.max(1, quantity)),
            image: product.image,
          },
        ])
      }
      toast(`${product.name} added to your box.`, 'success')
    },
    [commit, items, toast],
  )

  const updateQuantity = useCallback(
    (id: string, quantity: number) => {
      if (quantity <= 0) {
        commit(items.filter((item) => item.id !== id))
        return
      }
      commit(
        items.map((item) =>
          item.id === id ? { ...item, quantity: Math.min(99, quantity) } : item,
        ),
      )
    },
    [commit, items],
  )

  const removeItem = useCallback(
    (id: string) => {
      commit(items.filter((item) => item.id !== id))
      toast('Removed from your box.', 'info')
    },
    [commit, items, toast],
  )

  const clearCart = useCallback(() => {
    commit([])
  }, [commit])

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  )

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  const value = useMemo(
    () => ({ items, itemCount, subtotal, addItem, updateQuantity, removeItem, clearCart }),
    [addItem, clearCart, itemCount, items, removeItem, subtotal, updateQuantity],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}
