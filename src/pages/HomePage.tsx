import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Banknote,
  CalendarDays,
  Check,
  Croissant,
  HeartHandshake,
  PackageCheck,
  QrCode,
  Sparkles,
} from 'lucide-react'
import { business } from '../data/business'
import { useCatalog } from '../context/CatalogContext'
import {
  formatBakeDate,
  formatCutoff,
  formatShortBakeDate,
  getOrderingWindow,
} from '../lib/schedule'
import { formatPHP } from '../lib/utils'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { ProductCard } from '../components/products/ProductCard'
import { Reveal } from '../components/shared/Reveal'

const categoryImages: Record<string, string> = {
  breads:
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
  cakes:
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=80',
  cookies:
    'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1000&q=80',
  pastries:
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1000&q=80',
  boxes:
    'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1000&q=80',
}

export function HomePage() {
  const { products, categories } = useCatalog()
  const { bakeDate, cutoffDate } = getOrderingWindow()
  const featured = products.filter((product) => product.featured && product.available).slice(0, 3)
  const heroProduct = products.find((product) => product.id === 'prod-babka') ?? products[0]

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="mx-auto grid max-w-8xl gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:px-10 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up">
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-cocoa-soft/50" />
              Pre-order bakery &middot; {business.area}
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.8rem,7vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-ink">
              Fresh from Joyce's
              <br />
              <span className="italic text-cocoa">kitchen.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-cocoa-soft">
              Cakes, breads, cookies, and pastries made in small batches. Pre-order for Saturday
              pickup or delivery.
            </p>

            {/* Primary CTA — Order Now is the most important action */}
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild size="lg" className="h-14 gap-3 px-8 text-base font-semibold">
                <Link to="/menu">
                  Order Now
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="h-14 px-6 text-base">
                <Link to="/#how-it-works">How to Order</Link>
              </Button>
            </div>

            {/* Guest checkout reassurance */}
            <p className="mt-4 flex items-center gap-2 text-sm text-cocoa-soft">
              <Check className="h-4 w-4 text-success" />
              No account needed. Just your name and phone number.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-cocoa-soft">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" />
                Next bake: {formatShortBakeDate(bakeDate)}
              </span>
              <span className="h-1 w-1 rounded-full bg-cocoa-soft/40" />
              <span>Orders close {formatCutoff(cutoffDate)}</span>
            </div>
          </div>

          <div className="relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="absolute -left-6 top-20 hidden h-40 w-40 rounded-full bg-blue/70 blur-3xl lg:block" />
              <div className="relative overflow-hidden rounded-[12rem_12rem_2rem_2rem] border border-line bg-shell">
                <img
                  src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=85"
                  alt="Golden croissants stacked on a bakery counter"
                  className="image-warm aspect-[4/5] w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/35 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-paper">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-paper/70">
                      Baked this week
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold">
                      {heroProduct?.name ?? 'Cinnamon Babka'}
                    </p>
                  </div>
                  {heroProduct ? (
                    <Badge variant="blush" className="shrink-0">
                      {formatPHP(heroProduct.price)}
                    </Badge>
                  ) : null}
                </div>
              </div>
              <div className="absolute -bottom-6 -left-3 w-48 rounded-2xl border border-line bg-paper p-4 shadow-soft sm:-left-7 sm:w-56">
                <p className="eyebrow">A note from Joyce</p>
                <p className="mt-2 font-display text-lg leading-snug text-ink">
                  Everything is baked the morning you receive it.
                </p>
              </div>
              <div className="absolute -right-3 top-10 hidden rotate-3 rounded-full border border-line bg-paper px-4 py-2 text-xs font-semibold uppercase tracking-widest text-cocoa shadow-soft sm:block">
                Small batch only
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-line bg-shell/45">
          <div className="mx-auto flex max-w-8xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-4 text-xs font-semibold uppercase tracking-widest text-cocoa-soft sm:px-6 lg:px-10">
            <span>Real butter</span>
            <span className="h-1 w-1 rounded-full bg-cocoa-soft/40" />
            <span>Baked to order</span>
            <span className="h-1 w-1 rounded-full bg-cocoa-soft/40" />
            <span>Pickup &amp; delivery</span>
            <span className="h-1 w-1 rounded-full bg-cocoa-soft/40" />
            <span>Made in {business.area}</span>
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ────────────────────────────────────────── */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">
          <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Customer favorites</p>
              <h2 className="mt-3 max-w-xl font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">
                What people keep ordering.
              </h2>
            </div>
            <Link
              to="/menu"
              className="group inline-flex items-center gap-2 text-base font-semibold text-cocoa"
            >
              See all products
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product, index) => (
              <Reveal key={product.id} delay={index * 70}>
                <ProductCard
                  product={product}
                  category={categories.find((category) => category.id === product.categoryId)}
                />
              </Reveal>
            ))}
          </div>

          <Reveal delay={150}>
            <div className="mt-10 text-center">
              <Button asChild size="lg" className="h-14 px-10 text-base">
                <Link to="/menu">
                  See All Products
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CATEGORIES ───────────────────────────────────────────────── */}
      <section className="border-y border-line bg-shell/45 py-16 lg:py-24">
        <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">
          <Reveal>
            <p className="eyebrow">Our Products</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">
              What we bake.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.slice(0, 5).map((category, index) => {
              const image = categoryImages[category.slug] ?? products[0]?.image
              return (
                <Reveal key={category.id} delay={index * 55}>
                  <Link
                    to={`/menu?category=${category.slug}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-ink"
                  >
                    <img
                      src={image}
                      alt={category.name}
                      loading="lazy"
                      className="image-warm h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-paper">
                      <h3 className="font-display text-xl font-semibold leading-tight">
                        {category.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-paper/75">
                        {category.description}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── HOW TO ORDER ─────────────────────────────────────────────── */}
      <section id="how-it-works" className="scroll-mt-28 border-b border-line bg-paper py-16 lg:py-24">
        <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">How to Order</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">
              Three simple steps.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-cocoa-soft">
              Order before {formatCutoff(cutoffDate)} and your bakes will be ready on{' '}
              {formatBakeDate(bakeDate)}.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                number: '1',
                title: 'Choose what you want',
                body: 'Browse our products. Each item shows its price and available options. Sold-out items are clearly marked.',
                icon: Croissant,
              },
              {
                number: '2',
                title: 'Pay by GCash or cash',
                body: 'GCash: scan the QR and send your reference number. Cash: pay when you pick up or receive your order.',
                icon: QrCode,
              },
              {
                number: '3',
                title: 'Pick up or get it delivered',
                body: 'Collect on Saturday morning, or choose delivery for Saturday afternoon to your area.',
                icon: PackageCheck,
              },
            ].map((step, index) => (
              <Reveal key={step.number} delay={index * 80}>
                <div className="rounded-2xl border border-line bg-shell/40 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cocoa text-paper">
                    <span className="font-display text-xl font-bold">{step.number}</span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-cocoa-soft">{step.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={200}>
            <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-line bg-shell/50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-1 h-5 w-5 shrink-0 text-cocoa" />
                <div>
                  <p className="text-base font-semibold text-ink">
                    Next bake: {formatBakeDate(bakeDate)}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-cocoa-soft">
                    Orders close {formatCutoff(cutoffDate)}.
                  </p>
                </div>
              </div>
              <Button asChild size="lg" className="h-12 shrink-0 px-6 text-base">
                <Link to="/menu">Order Now</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── ABOUT JOYCE ──────────────────────────────────────────────── */}
      <section id="story" className="scroll-mt-28 py-16 lg:py-28">
        <div className="mx-auto grid max-w-8xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-20 lg:px-10">
          <Reveal>
            <div className="relative">
              <div className="overflow-hidden rounded-[2rem_6rem_2rem_2rem] border border-line bg-shell">
                <img
                  src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1100&q=85"
                  alt="A home baker working in a warm kitchen"
                  loading="lazy"
                  className="image-warm aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-5 -right-3 rounded-2xl border border-line bg-paper px-5 py-4 shadow-soft sm:-right-6">
                <p className="font-display text-2xl font-semibold text-ink">Joyce</p>
                <p className="text-sm font-semibold uppercase tracking-widest text-cocoa-soft">
                  Baker &amp; owner
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <p className="eyebrow">About DearBake</p>
            <h2 className="mt-3 max-w-xl font-display text-4xl font-semibold leading-[1.04] tracking-tight sm:text-5xl">
              A home kitchen, a short list, and a lot of care.
            </h2>
            <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-cocoa-soft">
              <p>
                DearBake is run by Joyce Ardina from a small kitchen in {business.area}. There is
                no production line here — just a mixer, a stack of well-used pans, and a list of
                names she bakes for.
              </p>
              <p>
                Every order is baked in a small batch, packed by hand, and sent out the same day.
              </p>
            </div>
            <p className="mt-7 font-display text-2xl italic text-cocoa">— Joyce</p>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6 text-base font-medium text-cocoa-soft">
              <span className="flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-cocoa" />
                Baked for people, not shelves
              </span>
              <span className="flex items-center gap-2">
                <Croissant className="h-5 w-5 text-cocoa" />
                Real butter, slow dough
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── PAYMENT INFO ─────────────────────────────────────────────── */}
      <section className="border-y border-line py-16 lg:py-24">
        <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Payment</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">
              We keep it simple.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-3xl border border-line bg-paper p-6 sm:p-8">
                <QrCode className="h-7 w-7 text-cocoa" />
                <h3 className="mt-5 font-display text-2xl font-semibold">Pay by GCash</h3>
                <p className="mt-3 text-base leading-relaxed text-cocoa-soft">
                  Scan Joyce's QR code, pay the exact total, then send your reference number.
                  Joyce checks the payment herself before marking your order paid.
                </p>
                <ul className="mt-5 space-y-3 text-base text-cocoa-soft">
                  {[
                    'Pay the exact amount shown',
                    'Send your reference number or screenshot',
                    'Joyce will verify and confirm',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="h-full rounded-3xl border border-line bg-blue-soft/70 p-6 sm:p-8">
                <Banknote className="h-7 w-7 text-cocoa" />
                <h3 className="mt-5 font-display text-2xl font-semibold">Pay in cash</h3>
                <p className="mt-3 text-base leading-relaxed text-cocoa-soft">
                  Prefer cash? No problem. Pay when you pick up or receive your order. Please
                  bring the exact amount if you can.
                </p>
                <div className="mt-5 rounded-xl border border-line bg-paper/65 p-4 text-sm leading-relaxed text-cocoa-soft">
                  Your order will show as Unpaid until Joyce receives payment at handover.
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ───────────────────────────────────────────────── */}
      <section className="pb-16 lg:pb-24 pt-16 lg:pt-24">
        <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="paper-panel relative overflow-hidden rounded-[2rem] border border-line bg-blush-soft px-6 py-14 text-center sm:px-12 lg:py-20">
              <div className="absolute left-8 top-8 hidden h-24 w-24 rounded-full border border-cocoa/10 lg:block" />
              <div className="absolute bottom-8 right-10 hidden h-16 w-16 rounded-full bg-blue/60 lg:block" />
              <p className="eyebrow">Ready to order?</p>
              <h2 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl">
                Order before {formatCutoff(cutoffDate)}.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-cocoa-soft">
                Pick up or get it delivered on {formatShortBakeDate(bakeDate)}. No account needed.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" className="h-14 px-10 text-base">
                  <Link to="/menu">
                    Order Now
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg" className="h-14 px-6 text-base">
                  <Link to="/track">Track an Order</Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
