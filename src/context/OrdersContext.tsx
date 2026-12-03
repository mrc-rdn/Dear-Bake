import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  CustomerDetails,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../types'
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage'
import { generateOrderReference, makeId } from '../lib/utils'
import { createSeedOrders } from '../data/seed'
import { business } from '../data/business'

interface NewOrderInput {
  customer: CustomerDetails
  items: OrderItem[]
  paymentMethod: PaymentMethod
  gcashReference?: string
  userId?: string
}

interface OrdersContextValue {
  orders: Order[]
  addOrder: (input: NewOrderInput) => Order
  findOrder: (reference: string) => Order | undefined
  findOrdersForUser: (userId: string) => Order[]
  updatePaymentStatus: (reference: string, status: PaymentStatus, note?: string) => void
  updateOrderStatus: (reference: string, status: OrderStatus, note?: string) => void
  resetOrders: () => void
  seedOrders: () => void
}

const OrdersContext = createContext<OrdersContextValue | null>(null)

function loadOrders() {
  const stored = readStorage<Order[]>(STORAGE_KEYS.orders, [])
  if (stored.length > 0) return stored
  const seeded = createSeedOrders()
  writeStorage(STORAGE_KEYS.orders, seeded)
  return seeded
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(() => loadOrders())

  const commit = useCallback((next: Order[]) => {
    setOrders(next)
    writeStorage(STORAGE_KEYS.orders, next)
  }, [])

  const addOrder = useCallback(
    ({ customer, items, paymentMethod, gcashReference, userId }: NewOrderInput) => {
      const now = new Date().toISOString()
      const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
      const deliveryFee = customer.fulfillment === 'delivery' ? business.deliveryFee : 0
      const paymentStatus: PaymentStatus =
        paymentMethod === 'gcash' ? 'pending_verification' : 'unpaid'
      const order: Order = {
        id: makeId('order'),
        reference: generateOrderReference(),
        createdAt: now,
        updatedAt: now,
        customer,
        items,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        paymentMethod,
        paymentStatus,
        orderStatus: 'pending',
        gcashReference: gcashReference?.trim() || undefined,
        userId,
        statusHistory: [{ status: 'pending', at: now, note: 'Order received.' }],
        paymentHistory: [
          {
            status: paymentStatus,
            at: now,
            note:
              paymentMethod === 'gcash'
                ? 'GCash reference submitted by customer. Awaiting manual verification.'
                : 'Cash payment is collected at handover.',
          },
        ],
      }
      commit([order, ...orders])
      return order
    },
    [commit, orders],
  )

  const findOrder = useCallback(
    (reference: string) =>
      orders.find((order) => order.reference.toLowerCase() === reference.trim().toLowerCase()),
    [orders],
  )

  const findOrdersForUser = useCallback(
    (userId: string) => orders.filter((order) => order.userId === userId),
    [orders],
  )

  const updatePaymentStatus = useCallback(
    (reference: string, status: PaymentStatus, note?: string) => {
      const now = new Date().toISOString()
      commit(
        orders.map((order) =>
          order.reference === reference
            ? {
                ...order,
                paymentStatus: status,
                updatedAt: now,
                paymentHistory: [
                  ...order.paymentHistory,
                  { status, at: now, note: note?.trim() || undefined },
                ],
              }
            : order,
        ),
      )
    },
    [commit, orders],
  )

  const updateOrderStatus = useCallback(
    (reference: string, status: OrderStatus, note?: string) => {
      const now = new Date().toISOString()
      commit(
        orders.map((order) =>
          order.reference === reference
            ? {
                ...order,
                orderStatus: status,
                updatedAt: now,
                statusHistory: [
                  ...order.statusHistory,
                  { status, at: now, note: note?.trim() || undefined },
                ],
              }
            : order,
        ),
      )
    },
    [commit, orders],
  )

  const resetOrders = useCallback(() => {
    const seeded = createSeedOrders()
    commit(seeded)
  }, [commit])

  const seedOrders = useCallback(() => {
    const seeded = createSeedOrders()
    commit(seeded)
  }, [commit])

  const value = useMemo(
    () => ({
      orders,
      addOrder,
      findOrder,
      findOrdersForUser,
      updatePaymentStatus,
      updateOrderStatus,
      resetOrders,
      seedOrders,
    }),
    [
      addOrder,
      findOrder,
      findOrdersForUser,
      orders,
      resetOrders,
      seedOrders,
      updateOrderStatus,
      updatePaymentStatus,
    ],
  )

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

export function useOrders() {
  const context = useContext(OrdersContext)
  if (!context) throw new Error('useOrders must be used within OrdersProvider')
  return context
}
