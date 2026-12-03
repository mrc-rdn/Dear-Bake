import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { AuthLayout } from '../components/layout/AuthLayout'
import { Button } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { Input } from '../components/ui/input'
import { DEMO_ACCOUNTS, useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { currentUser, login } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = searchParams.get('next')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (currentUser) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : next || '/account'} replace />
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const result = login(email, password)
    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in.')
      return
    }
    if (result.user?.role === 'admin') {
      navigate('/admin')
      return
    }
    navigate(next || '/account')
  }

  const fillDemo = (role: 'customer' | 'admin') => {
    setEmail(DEMO_ACCOUNTS[role].email)
    setPassword(DEMO_ACCOUNTS[role].password)
    setError('')
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Hello, Dearie."
      description="Sign in to see your orders, track a bake, or reorder something you loved. Guest checkout is always available too."
      footer={
        <p className="text-sm text-cocoa-soft">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-cocoa hover:underline">
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="email" required>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="pl-10"
              autoComplete="email"
            />
          </div>
        </Field>
        <Field label="Password" htmlFor="password" required>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your demo password"
              className="pl-10"
              autoComplete="current-password"
            />
          </div>
        </Field>
        {error ? (
          <p className="rounded-xl bg-danger/5 px-3 py-2 text-xs font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" className="w-full">
          Sign in
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-line bg-shell/45 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-cocoa">
          <ShieldCheck className="h-3.5 w-3.5" />
          Demo accounts
        </div>
        <p className="mt-1.5 text-[0.68rem] leading-relaxed text-cocoa-soft">
          This is a frontend prototype. Never enter a real password. Use a demo account to explore
          the customer and owner flows.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => fillDemo('customer')}>
            Fill customer demo
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => fillDemo('admin')}>
            Fill owner demo
          </Button>
        </div>
        <p className="mt-2 text-[0.65rem] text-cocoa-soft">
          Customer: {DEMO_ACCOUNTS.customer.email} · Owner: {DEMO_ACCOUNTS.admin.email}
        </p>
      </div>

      <p className="mt-5 text-center text-xs text-cocoa-soft">
        Owner?{' '}
        <Link to="/admin/login" className="font-semibold text-cocoa hover:underline">
          Open the owner studio
        </Link>
      </p>
    </AuthLayout>
  )
}
