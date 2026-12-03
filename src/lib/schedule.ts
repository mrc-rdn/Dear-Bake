import { business } from '../data/business'
import type { FulfillmentMethod } from '../types'

function startOfDay(date: Date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

function addDays(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function getCutoffForBake(bakeDate: Date) {
  const cutoff = new Date(bakeDate)
  const diff = (cutoff.getDay() - business.schedule.cutoffDay + 7) % 7
  cutoff.setDate(cutoff.getDate() - diff)
  cutoff.setHours(business.schedule.cutoffHour, 0, 0, 0)
  return cutoff
}

export function getNextBakeDate(now = new Date()) {
  const today = startOfDay(now)
  const diff = (business.schedule.bakeDay - today.getDay() + 7) % 7
  return addDays(today, diff === 0 ? 7 : diff)
}

export function getOrderingWindow(now = new Date()) {
  let bakeDate = getNextBakeDate(now)
  let cutoffDate = getCutoffForBake(bakeDate)

  while (now > cutoffDate) {
    bakeDate = addDays(bakeDate, 7)
    cutoffDate = getCutoffForBake(bakeDate)
  }

  return { bakeDate, cutoffDate }
}

export function formatBakeDate(date: Date) {
  return new Intl.DateTimeFormat('en-PH', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

export function formatShortBakeDate(date: Date) {
  return new Intl.DateTimeFormat('en-PH', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function formatCutoff(date: Date) {
  return new Intl.DateTimeFormat('en-PH', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function getSlotLabel(fulfillment: FulfillmentMethod) {
  return fulfillment === 'pickup' ? business.pickupSchedule : business.deliverySchedule
}

export function getSlotValue(fulfillment: FulfillmentMethod) {
  if (fulfillment === 'pickup') {
    return `${business.schedule.pickupStart}–${business.schedule.pickupEnd}`
  }
  return `${business.schedule.deliveryStart}–${business.schedule.deliveryEnd}`
}
