import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { InstagramIcon } from '../shared/InstagramIcon'
import { business } from '../../data/business'
import { Logo } from '../shared/Logo'

interface AuthLayoutProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ eyebrow, title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden min-h-screen overflow-hidden bg-ink lg:block">
        <img
          src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=85"
          alt="Freshly baked bread on a wooden table"
          className="image-warm h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
          <p className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-paper xl:text-5xl">
            A little box of
            <br />
            something dear.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/65">
            Pre-order from Joyce’s kitchen, then pick it up or have it delivered on bake day.
          </p>
          <div className="mt-8 flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-paper/45">
            <span>Small batch</span>
            <span className="h-px w-8 bg-paper/25" />
            <span>Baked to order</span>
          </div>
        </div>
        <div className="absolute left-10 top-10 xl:left-14 xl:top-14">
          <Logo tone="light" />
        </div>
      </div>

      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:justify-end lg:py-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-cocoa-soft transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to the bakery
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-md">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-cocoa-soft">{description}</p>
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-6">{footer}</div> : null}
            <a
              href={business.instagram}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-cocoa-soft transition hover:text-ink"
            >
              <InstagramIcon className="h-3.5 w-3.5" />
              Follow the bakes on Instagram
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
