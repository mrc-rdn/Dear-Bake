export type PaymentMethod = 'gcash' | 'cash'
export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid' | 'rejected'
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'
export type FulfillmentMethod = 'pickup' | 'delivery'
export type UserRole = 'customer' | 'admin'

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  sortOrder: number
}

export interface ProductVariant {
  id: string
  name: string
  priceDelta: number
}

export interface Product {
  id: string
  slug: string
  name: string
  categoryId: string
  description: string
  story?: string
  price: number
  image: string
  gallery?: string[]
  variants: ProductVariant[]
  available: boolean
  featured: boolean
  bestSeller: boolean
  tags: string[]
  prepDays?: number
  sortOrder: number
}

export interface Catalog {
  categories: Category[]
  products: Product[]
}

export interface CartItem {
  id: string
  productId: string
  variantId?: string
  name: string
  variantName?: string
  unitPrice: number
  quantity: number
  image: string
}

export interface CustomerDetails {
  fullName: string
  phone: string
  email: string
  fulfillment: FulfillmentMethod
  address?: string
  deliveryArea?: string
  preferredDate: string
  preferredSlot: string
  notes?: string
}

export interface OrderItem {
  productId: string
  name: string
  variantName?: string
  unitPrice: number
  quantity: number
  image: string
}

export interface StatusEvent<TStatus extends string> {
  status: TStatus
  at: string
  note?: string
}

export interface Order {
  id: string
  reference: string
  createdAt: string
  updatedAt: string
  customer: CustomerDetails
  items: OrderItem[]
  subtotal: number
  deliveryFee: number
  total: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  gcashReference?: string
  paymentNote?: string
  userId?: string
  statusHistory: StatusEvent<OrderStatus>[]
  paymentHistory: StatusEvent<PaymentStatus>[]
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  passwordHash: string
  role: UserRole
  createdAt: string
}
