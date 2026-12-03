import { ArrowRight, MapPin, Truck } from 'lucide-react'
import type { Order } from '../../types'
import { formatDate, formatPHP } from '../../lib/utils'
import { OrderStatusBadge, PaymentStatusBadge } from '../shared/StatusBadge'

interface OrderTableProps {
  orders: Order[]
  onSelect: (order: Order) => void
  emptyMessage?: string
}

export function OrderTable({
  orders,
  onSelect,
  emptyMessage = 'No orders match these filters.',
}: OrderTableProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-paper/60 px-5 py-12 text-center text-sm text-cocoa-soft">
        {emptyMessage}
      </div>
    )
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-paper lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-shell/50 text-[0.6rem] uppercase tracking-[0.14em] text-cocoa-soft">
            <tr>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Handover</th>
              <th className="px-4 py-3 font-semibold">Payment</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Total</th>
              <th className="w-10 px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((order) => (
              <tr
                key={order.id}
                onClick={() => onSelect(order)}
                className="cursor-pointer transition hover:bg-shell/35"
              >
                <td className="px-4 py-3.5 align-top">
                  <p className="font-semibold text-ink">{order.reference}</p>
                  <p className="mt-0.5 text-[0.65rem] text-cocoa-soft">
                    {formatDate(order.createdAt)}
                  </p>
                </td>
                <td className="px-4 py-3.5 align-top">
                  <p className="font-medium text-ink">{order.customer.fullName}</p>
                  <p className="text-[0.65rem] text-cocoa-soft">{order.customer.phone}</p>
                </td>
                <td className="px-4 py-3.5 align-top">
                  <span className="inline-flex items-center gap-1.5 text-xs text-cocoa-soft">
                    {order.customer.fulfillment === 'pickup' ? (
                      <MapPin className="h-3.5 w-3.5" />
                    ) : (
                      <Truck className="h-3.5 w-3.5" />
                    )}
                    {order.customer.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
                  </span>
                  <p className="mt-1 max-w-[10rem] truncate text-[0.65rem] text-cocoa-soft">
                    {order.customer.preferredSlot}
                  </p>
                </td>
                <td className="px-4 py-3.5 align-top">
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <p className="mt-1 text-[0.62rem] uppercase tracking-[0.1em] text-cocoa-soft">
                    {order.paymentMethod === 'gcash' ? 'GCash' : 'Cash'}
                  </p>
                </td>
                <td className="px-4 py-3.5 align-top">
                  <OrderStatusBadge status={order.orderStatus} />
                </td>
                <td className="px-4 py-3.5 text-right align-top font-semibold tabular-nums text-ink">
                  {formatPHP(order.total)}
                </td>
                <td className="px-4 py-3.5 align-top">
                  <ArrowRight className="h-4 w-4 text-cocoa-soft" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2.5 lg:hidden">
        {orders.map((order) => (
          <button
            key={order.id}
            type="button"
            onClick={() => onSelect(order)}
            className="w-full rounded-2xl border border-line bg-paper p-4 text-left transition hover:border-cocoa/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">{order.reference}</p>
                <p className="mt-0.5 text-xs text-cocoa-soft">{order.customer.fullName}</p>
              </div>
              <p className="shrink-0 font-display text-lg font-semibold tabular-nums text-ink">
                {formatPHP(order.total)}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <OrderStatusBadge status={order.orderStatus} />
              <PaymentStatusBadge status={order.paymentStatus} />
              <span className="ml-auto text-[0.62rem] uppercase tracking-[0.1em] text-cocoa-soft">
                {order.paymentMethod === 'gcash' ? 'GCash' : 'Cash'} ·{' '}
                {order.customer.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
              </span>
            </div>
          </button>
        ))}
      </div>
    </>
  )
}
