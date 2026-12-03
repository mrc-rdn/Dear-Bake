import type { ReactNode } from 'react'
import { formatPHP } from '../../lib/utils'

interface SummaryItem {
  name: string
  variantName?: string
  quantity: number
  unitPrice: number
  image?: string
}

interface OrderSummaryProps {
  items: SummaryItem[]
  subtotal: number
  deliveryFee?: number
  total: number
  title?: string
  note?: string
  footer?: ReactNode
}

export function OrderSummary({
  items,
  subtotal,
  deliveryFee = 0,
  total,
  title = 'Order summary',
  note,
  footer,
}: OrderSummaryProps) {
  return (
    <aside className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
      <ul className="mt-5 space-y-4">
        {items.map((item, index) => (
          <li key={`${item.name}-${item.variantName ?? ''}-${index}`} className="flex gap-3">
            {item.image ? (
              <img
                src={item.image}
                alt=""
                className="image-warm h-14 w-14 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <div className="h-14 w-14 shrink-0 rounded-xl bg-shell" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug text-ink">{item.name}</p>
              {item.variantName ? (
                <p className="text-xs text-cocoa-soft">{item.variantName}</p>
              ) : null}
              <p className="mt-0.5 text-xs text-cocoa-soft">
                {item.quantity} × {formatPHP(item.unitPrice)}
              </p>
            </div>
            <p className="whitespace-nowrap text-sm font-semibold tabular-nums text-cocoa">
              {formatPHP(item.unitPrice * item.quantity)}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between gap-4 text-cocoa-soft">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatPHP(subtotal)}</span>
        </div>
        {deliveryFee > 0 ? (
          <div className="flex justify-between gap-4 text-cocoa-soft">
            <span>Delivery fee</span>
            <span className="tabular-nums">{formatPHP(deliveryFee)}</span>
          </div>
        ) : null}
        <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <span className="font-semibold text-ink">Total</span>
          <span className="font-display text-2xl font-semibold tabular-nums text-ink">
            {formatPHP(total)}
          </span>
        </div>
      </div>
      {note ? <p className="mt-4 text-xs leading-relaxed text-cocoa-soft">{note}</p> : null}
      {footer ? <div className="mt-5">{footer}</div> : null}
    </aside>
  )
}
