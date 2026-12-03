import { Link } from 'react-router-dom'
import { ArrowLeft, Croissant, Search } from 'lucide-react'
import { Button } from '../components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-16">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blush-soft text-cocoa">
          <Croissant className="h-7 w-7" />
        </div>
        <p className="eyebrow mt-6">404 · Off the menu</p>
        <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.96] tracking-[-0.05em] sm:text-6xl">
          This page went out
          <br />
          <span className="italic text-cocoa">with the bake.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-cocoa-soft">
          The link may be old, or the page may have moved. The menu is still warm, and the order
          tracker still works.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
              Back to the bakery
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/track">
              <Search className="h-4 w-4" />
              Track an order
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
