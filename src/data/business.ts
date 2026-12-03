/**
 * DearBake business details.
 *
 * EVERYTHING MARKED "PLACEHOLDER" IS SAFE TO EDIT.
 * Keep the shape of the object intact so the app keeps working.
 * The owner can replace these values here, or later move them into Supabase.
 */
export interface BusinessInfo {
  name: string
  owner: string
  tagline: string
  shortDescription: string
  phone: string
  email: string
  pickupAddress: string
  area: string
  pickupSchedule: string
  deliverySchedule: string
  deliveryAreas: string[]
  deliveryFee: number
  deliveryFeeIsPlaceholder: boolean
  orderCutoff: string
  leadTime: string
  gcashName: string
  gcashNumber: string
  gcashQr: string | null
  instagram: string
  facebook: string
  hours: string
  schedule: {
    bakeDay: number
    cutoffDay: number
    cutoffHour: number
    pickupStart: string
    pickupEnd: string
    deliveryStart: string
    deliveryEnd: string
  }
  isDemo: boolean
}

export const business: BusinessInfo = {
  name: 'DearBake',
  owner: 'Joyce Ardina',
  tagline: 'Small-batch bakes for the Dearies.',
  shortDescription:
    'A home bakery in Makati making breads, cakes, cookies, and pastries in small batches. Pre-order for Saturday pickup or delivery.',
  phone: '0917 000 0000',
  email: 'hello@dearbake.ph',
  pickupAddress: '123 Placeholder Street, Makati City',
  area: 'Makati City',
  pickupSchedule: 'Saturdays, 9:00 AM – 12:00 PM',
  deliverySchedule: 'Saturdays, 1:00 PM – 5:00 PM',
  deliveryAreas: ['Makati', 'BGC', 'Mandaluyong', 'Pasig'],
  deliveryFee: 150,
  deliveryFeeIsPlaceholder: true,
  orderCutoff: 'Thursdays, 8:00 PM',
  leadTime: 'Orders are baked on Saturday.',
  gcashName: 'Joyce Ardina (PLACEHOLDER)',
  gcashNumber: '0917 000 0000 (PLACEHOLDER)',
  gcashQr: null,
  instagram: 'https://www.instagram.com/dearbake2026/',
  facebook: '',
  hours: 'Tue–Sat, 9:00 AM – 6:00 PM',
  schedule: {
    bakeDay: 6,
    cutoffDay: 4,
    cutoffHour: 20,
    pickupStart: '09:00',
    pickupEnd: '12:00',
    deliveryStart: '13:00',
    deliveryEnd: '17:00',
  },
  isDemo: true,
}

export const PLACEHOLDER_NOTE =
  'Placeholder details — replace with the owner’s real information before launch.'
