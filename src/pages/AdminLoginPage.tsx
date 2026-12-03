import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { AuthLayout } from '../components/layout/AuthLayout'
import { Button } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { Input } from '../components/ui/input'
import { DEMO_ACCOUNTS, useAuth } from '../context/AuthContext'

export function AdminLoginPage() {
  const { currentUser, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState(DEMO_ACCOUNTS.admin.email)
  const [password, setPassword] = useState(DEMO_ACCOUNTS.admin.password)
  const [error, setError] = useState('')

  if (currentUser?.role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const result = login(email, password, 'admin')
    if (!result.ok) {
      setError(result.error ?? 'Unable to open the owner studio.')
      return
    }
    navigate('/admin')
  }

  return (
    <AuthLayout
      eyebrow="Owner studio"
      title="Welcome back, Joyce."
      description="This is the demo owner studio. It uses a local browser session, not a secure production login."
      footer={
        <p className="text-sm text-cocoa-soft">
          Customer?{' '}
          <Link to="/login" className="font-semibold text-cocoa hover:underline">
            Sign in here
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Owner email" htmlFor="admin-email" required>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
            <Input
              id="admin-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="pl-10"
              autoComplete="email"
            />
          </div>
        </Field>
        <Field label="Password" htmlFor="admin-password" required>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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
          Open owner studio
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-line bg-shell/45 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-cocoa">
          <ShieldCheck className="h-3.5 w-3.5" />
          Demo owner account
        </div>
        <p className="mt-1.5 text-[0.68rem] leading-relaxed text-cocoa-soft">
          Email: {DEMO_ACCOUNTS.admin.email}
          <br />
          Password: {DEMO_ACCOUNTS.admin.password}
        </p>
        <p className="mt-2 text-[0.65rem] leading-relaxed text-cocoa-soft">
          This account is pre-filled for convenience. Do not use real credentials in this prototype.
        </p>
      </div>

      <p className="mt-5 text-center text-xs text-cocoa-soft">
        <Link to="/" className="font-semibold text-cocoa hover:underline">
          Back to the bakery
        </Link>
      </p>
    </AuthLayout>
  )
}
