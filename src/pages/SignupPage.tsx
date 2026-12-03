import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react'
import { AuthLayout } from '../components/layout/AuthLayout'
import { Button } from '../components/ui/button'
import { Field } from '../components/ui/field'
import { Input } from '../components/ui/input'
import { useAuth } from '../context/AuthContext'
import { isValidPHPhone } from '../lib/utils'

interface SignupErrors {
  name?: string
  email?: string
  phone?: string
  password?: string
}

export function SignupPage() {
  const { currentUser, signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<SignupErrors>({})
  const [formError, setFormError] = useState('')

  if (currentUser) {
    return <Navigate to="/account" replace />
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    const nextErrors: SignupErrors = {}
    if (name.trim().length < 2) nextErrors.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email.'
    if (!isValidPHPhone(phone)) nextErrors.phone = 'Use a Philippine mobile number, like 0917 123 4567.'
    if (password.length < 6) nextErrors.password = 'Use at least 6 characters.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const result = signup({ name, email, phone, password })
    if (!result.ok) {
      setFormError(result.error ?? 'Unable to create the account.')
      return
    }
    navigate('/account')
  }

  return (
    <AuthLayout
      eyebrow="Join the Dearies"
      title="A little account, a shorter queue."
      description="Create a demo account to keep your orders in one place and track your bakes. Checkout still works without an account."
      footer={
        <p className="text-sm text-cocoa-soft">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-cocoa hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name} required>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
            <Input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              className="pl-10"
              autoComplete="name"
            />
          </div>
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email} required>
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
        <Field label="Mobile number" htmlFor="phone" error={errors.phone} required>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
            <Input
              id="phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0917 123 4567"
              className="pl-10"
              inputMode="tel"
              autoComplete="tel"
            />
          </div>
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          error={errors.password}
          hint="Demo only. This is stored in your browser, not on a server."
          required
        >
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-soft" />
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              className="pl-10"
              autoComplete="new-password"
            />
          </div>
        </Field>
        {formError ? (
          <p className="rounded-xl bg-danger/5 px-3 py-2 text-xs font-medium text-danger" role="alert">
            {formError}
          </p>
        ) : null}
        <Button type="submit" size="lg" className="w-full">
          Create account
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>
      <p className="mt-4 text-[0.68rem] leading-relaxed text-cocoa-soft">
        By creating an account you understand this is a frontend prototype and not a secure
        production login. The owner studio has a separate demo account.
      </p>
    </AuthLayout>
  )
}
