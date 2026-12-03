import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, ShoppingBag, UserRound } from 'lucide-react'
import { InstagramIcon } from '../shared/InstagramIcon'
import { business } from '../../data/business'
import { formatCutoff, formatShortBakeDate, getOrderingWindow } from '../../lib/schedule'
import { cn, initials } from '../../lib/utils'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { Logo } from '../shared/Logo'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Order Now', to: '/menu' },
  { label: 'How to Order', to: '/#how-it-works' },
  { label: 'Track Order', to: '/track' },
]

export function SiteHeader() {
  const { currentUser } = useAuth()
  const { itemCount } = useCart()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { bakeDate, cutoffDate } = getOrderingWindow()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname, location.hash])

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/95">
      <div className="bg-cocoa text-paper">
        <div className="mx-auto flex max-w-8xl flex-col gap-0.5 px-4 py-2 text-sm font-medium tracking-wide sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>
            Next bake: <span className="font-semibold">{formatShortBakeDate(bakeDate)}</span>
            <span className="mx-2 text-paper/40">·</span>
            Order by {formatCutoff(cutoffDate)}
          </p>
          <Link to="/menu" className="link-underline w-fit text-paper/90 hover:text-paper">
            Order Now →
          </Link>
        </div>
      </div>

      <div className="mx-auto flex h-[4.5rem] max-w-8xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Logo />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {navItems.map((item) =>
            item.to.startsWith('/#') || item.to === '/' ? (
              <Link
                key={item.label}
                to={item.to}
                className="text-base font-medium text-cocoa-soft transition hover:text-ink"
              >
                {item.label}
              </Link>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'text-base font-medium transition hover:text-ink',
                    isActive ? 'text-ink' : 'text-cocoa-soft',
                  )
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            to={currentUser ? '/account' : '/login'}
            className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-cocoa transition hover:bg-shell sm:flex"
          >
            {currentUser ? (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blush text-[0.62rem] font-bold text-cocoa">
                {initials(currentUser.name)}
              </span>
            ) : (
              <UserRound className="h-4 w-4" />
            )}
            <span className="hidden xl:inline">{currentUser ? currentUser.name.split(' ')[0] : 'Sign in'}</span>
          </Link>

          {currentUser?.role === 'admin' ? (
            <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
              <Link to="/admin">Owner studio</Link>
            </Button>
          ) : null}

          <Link
            to="/cart"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-cocoa transition hover:bg-shell"
            aria-label={`View cart, ${itemCount} items`}
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-cocoa px-1 text-[0.6rem] font-bold text-paper">
                {itemCount}
              </span>
            ) : null}
          </Link>

          <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition hover:bg-shell lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </DialogTrigger>
            <DialogContent className="left-auto right-0 top-0 h-full max-h-none w-[86%] max-w-sm translate-x-0 translate-y-0 rounded-none rounded-l-3xl p-0 data-[state=open]:animate-slide-in">
              <div className="flex h-full flex-col p-6">
                <DialogHeader className="mb-8">
                  <Logo />
                  <DialogTitle className="sr-only">DearBake menu</DialogTitle>
                  <DialogDescription className="sr-only">
                    Navigate the bakery, cart, account, and owner studio.
                  </DialogDescription>
                </DialogHeader>

                <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                  {navItems.map((item) => (
                    <DialogClose asChild key={item.label}>
                      <Link
                        to={item.to}
                        className="rounded-xl px-3 py-3 font-display text-2xl font-semibold tracking-tight text-ink transition hover:bg-shell"
                      >
                        {item.label}
                      </Link>
                    </DialogClose>
                  ))}
                </nav>

                <div className="mt-8 space-y-2 border-t border-line pt-6">
                  <DialogClose asChild>
                    <Link
                      to={currentUser ? '/account' : '/login'}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-cocoa transition hover:bg-shell"
                    >
                      <UserRound className="h-4 w-4" />
                      {currentUser ? `Signed in as ${currentUser.name}` : 'Sign in or create an account'}
                    </Link>
                  </DialogClose>
                  <DialogClose asChild>
                    <Link
                      to="/cart"
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-cocoa transition hover:bg-shell"
                    >
                      <ShoppingBag className="h-5 w-5" />
                      View Cart ({itemCount})
                    </Link>
                  </DialogClose>
                  {currentUser?.role === 'admin' ? (
                    <DialogClose asChild>
                      <Link
                        to="/admin"
                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-cocoa transition hover:bg-shell"
                      >
                        Owner studio
                      </Link>
                    </DialogClose>
                  ) : null}
                  <a
                    href={business.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-cocoa transition hover:bg-shell"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    @dearbake2026
                  </a>
                </div>

                <p className="mt-auto pt-8 text-xs leading-relaxed text-cocoa-soft">
                  Small-batch bakes for the Dearies. Pre-order only.
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  )
}
