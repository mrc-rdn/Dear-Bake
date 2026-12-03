import type { OrderStatus, PaymentStatus } from '../../types'
import { Badge } from '../ui/badge'

const paymentLabels: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  pending_verification: 'Pending verification',
  paid: 'Paid',
  rejected: 'Rejected',
}

const paymentVariants: Record<
  PaymentStatus,
  'neutral' | 'warning' | 'success' | 'danger'
> = {
  unpaid: 'neutral',
  pending_verification: 'warning',
  paid: 'success',
  rejected: 'danger',
}

const orderLabels: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const orderVariants: Record<
  OrderStatus,
  'neutral' | 'info' | 'warning' | 'success' | 'danger' | 'cocoa'
> = {
  pending: 'neutral',
  confirmed: 'info',
  preparing: 'warning',
  ready: 'cocoa',
  completed: 'success',
  cancelled: 'danger',
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge variant={paymentVariants[status]}>{paymentLabels[status]}</Badge>
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={orderVariants[status]}>{orderLabels[status]}</Badge>
}

export { paymentLabels, orderLabels }
