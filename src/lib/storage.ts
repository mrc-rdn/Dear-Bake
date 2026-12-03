export const STORAGE_KEYS = {
  catalog: 'dearbake.catalog.v1',
  cart: 'dearbake.cart.v1',
  orders: 'dearbake.orders.v1',
  users: 'dearbake.users.v1',
  session: 'dearbake.session.v1',
} as const

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable in private modes. The UI still works in memory.
  }
}

export function removeStorage(key: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore blocked storage.
  }
}
