import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { InstagramIcon } from '../shared/InstagramIcon'
import { business } from '../../data/business'
import { Logo } from '../shared/Logo'

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-8xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.7fr_0.7fr_1fr]">

          {/* Brand */}
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-xs text-base leading-relaxed text-paper/65">
              {business.shortDescription}
            </p>
            <a
              href={business.instagram}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-paper/80 transition hover:text-paper"
            >
              <InstagramIcon className="h-4 w-4" />
              @dearbake2026
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Quick links */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-paper/40">
              Quick links
            </p>
            <ul className="mt-4 space-y-3 text-base text-paper/70">
              <li>
                <Link to="/menu" className="transition hover:text-paper">
                  Order Now
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="transition hover:text-paper">
                  How to Order
                </Link>
              </li>
              <li>
                <Link to="/track" className="transition hover:text-paper">
                  Track an Order
                </Link>
              </li>
              <li>
                <Link to="/#story" className="transition hover:text-paper">
                  About DearBake
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-paper/40">
              Account
            </p>
            <ul className="mt-4 space-y-3 text-base text-paper/70">
              <li>
                <Link to="/cart" className="transition hover:text-paper">
                  View Cart
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-paper">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="transition hover:text-paper">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="transition hover:text-paper/50">
                  Owner Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-paper/40">
              Contact &amp; Pickup
            </p>
            <ul className="mt-4 space-y-4 text-base text-paper/70">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blush" />
                <span>{business.pickupAddress}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-blush" />
                <span>{business.phone}</span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-blush" />
                <span>{business.email}</span>
              </li>
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-paper/40">{business.hours}</p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-paper/10 pt-6 text-sm text-paper/40 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} DearBake. Baked in small batches.</p>
          <p>
            Prototype storefront &mdash; placeholder details to be replaced before launch.
          </p>
        </div>
      </div>
    </footer>
  )
}
