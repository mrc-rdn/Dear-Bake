import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { User, UserRole } from '../types'
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../lib/storage'
import { hashPassword, makeId } from '../lib/utils'
import { seedUsers } from '../data/seed'

interface AuthResult {
  ok: boolean
  error?: string
  user?: User
}

interface SignupInput {
  name: string
  email: string
  phone: string
  password: string
}

interface AuthContextValue {
  currentUser: User | null
  isReady: boolean
  login: (email: string, password: string, role?: UserRole) => AuthResult
  signup: (input: SignupInput) => AuthResult
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const DEMO_ACCOUNTS = {
  customer: { email: 'dearie@dearbake.ph', password: 'dearbake2026' },
  admin: { email: 'admin@dearbake.ph', password: 'dearbake2026' },
} as const

function loadUsers() {
  const stored = readStorage<User[]>(STORAGE_KEYS.users, [])
  const merged = [...stored]
  for (const seedUser of seedUsers) {
    if (!merged.some((user) => user.email.toLowerCase() === seedUser.email.toLowerCase())) {
      merged.push(seedUser)
    }
  }
  writeStorage(STORAGE_KEYS.users, merged)
  return merged
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(() => loadUsers())
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.session, null),
  )

  const currentUser = useMemo(
    () => users.find((user) => user.id === sessionUserId) ?? null,
    [sessionUserId, users],
  )

  const persistUsers = useCallback((next: User[]) => {
    setUsers(next)
    writeStorage(STORAGE_KEYS.users, next)
  }, [])

  const login = useCallback(
    (email: string, password: string, role?: UserRole): AuthResult => {
      const normalizedEmail = email.trim().toLowerCase()
      const user = users.find((item) => item.email.toLowerCase() === normalizedEmail)
      if (!user || user.passwordHash !== hashPassword(password)) {
        return { ok: false, error: 'We couldn’t match that email and password.' }
      }
      if (role && user.role !== role) {
        return {
          ok: false,
          error:
            role === 'admin'
              ? 'That account is a customer account. Use an owner account to open the studio.'
              : 'That account belongs to the owner. Use the owner sign-in link.',
        }
      }
      setSessionUserId(user.id)
      writeStorage(STORAGE_KEYS.session, user.id)
      return { ok: true, user }
    },
    [users],
  )

  const signup = useCallback(
    ({ name, email, phone, password }: SignupInput): AuthResult => {
      const normalizedEmail = email.trim().toLowerCase()
      if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with that email already exists.' }
      }
      if (password.length < 6) {
        return { ok: false, error: 'Use at least 6 characters for the demo password.' }
      }
      const user: User = {
        id: makeId('user'),
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        passwordHash: hashPassword(password),
        role: 'customer',
        createdAt: new Date().toISOString(),
      }
      persistUsers([...users, user])
      setSessionUserId(user.id)
      writeStorage(STORAGE_KEYS.session, user.id)
      return { ok: true, user }
    },
    [persistUsers, users],
  )

  const logout = useCallback(() => {
    setSessionUserId(null)
    removeStorage(STORAGE_KEYS.session)
  }, [])

  const value = useMemo(
    () => ({ currentUser, isReady: true, login, signup, logout }),
    [currentUser, login, logout, signup],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export { DEMO_ACCOUNTS }
