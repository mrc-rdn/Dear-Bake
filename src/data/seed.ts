import type { Category, Order, Product, User } from '../types'
import { business } from './business'
import { getOrderingWindow } from '../lib/schedule'
import { hashPassword } from '../lib/utils'

const image = (id: string, width = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`

export const imagePresets = [
  { label: 'Sourdough loaf', url: image('photo-1509440159596-0249088772ff') },
  { label: 'Milk bread', url: image('photo-1549931319-a545dcf3bc73') },
  { label: 'Cinnamon babka', url: image('photo-1587241321921-91a834d6d191') },
  { label: 'Cheesecake', url: image('photo-1533134242443-d4fd215305ad') },
  { label: 'Chocolate cake', url: image('photo-1578985545062-69928b1d9587') },
  { label: 'Chiffon cake', url: image('photo-1565958011703-44f9829ba187') },
  { label: 'Cookies', url: image('photo-1499636136210-6f4ee915583e') },
  { label: 'Crinkles', url: image('photo-1621303837174-89787a7d4729') },
  { label: 'Croissants', url: image('photo-1555507036-ab1f4038808a') },
  { label: 'Pastry', url: image('photo-1530610476181-d83430b64dcd') },
  { label: 'Cinnamon roll', url: image('photo-1509365465985-25d11c17e812') },
  { label: 'Bakery table', url: image('photo-1517433670267-08bbd4be890f') },
]

export const seedCategories: Category[] = [
  {
    id: 'cat-breads',
    name: 'Breads & Loaves',
    slug: 'breads',
    description: 'Slow-fermented loaves and soft, pull-apart breads.',
    sortOrder: 1,
  },
  {
    id: 'cat-cakes',
    name: 'Cakes',
    slug: 'cakes',
    description: 'Celebration cakes and quiet little slices for a slow afternoon.',
    sortOrder: 2,
  },
  {
    id: 'cat-cookies',
    name: 'Cookies & Bites',
    slug: 'cookies',
    description: 'Boxed cookies for sharing, gifting, or not sharing at all.',
    sortOrder: 3,
  },
  {
    id: 'cat-pastries',
    name: 'Pastries',
    slug: 'pastries',
    description: 'Laminated, rolled, and baked until deeply golden.',
    sortOrder: 4,
  },
  {
    id: 'cat-boxes',
    name: 'Boxes & Bundles',
    slug: 'boxes',
    description: 'A little of everything, packed for the people you love.',
    sortOrder: 5,
  },
]

export const seedProducts: Product[] = [
  {
    id: 'prod-sourdough',
    slug: 'country-sourdough',
    name: 'Country Sourdough',
    categoryId: 'cat-breads',
    description:
      'A naturally leavened loaf with a crackling crust, an open crumb, and a gentle tang. Baked dark, the way bread should be.',
    story:
      'Our starter is fed twice a day and has been with the kitchen since the beginning. The loaf is mixed slowly, rested overnight, and baked the morning of pickup.',
    price: 320,
    image: image('photo-1509440159596-0249088772ff'),
    gallery: [image('photo-1608198093002-ad4e005484ec'), image('photo-1549931319-a545dcf3bc73')],
    variants: [],
    available: true,
    featured: true,
    bestSeller: true,
    tags: ['naturally leavened', 'whole loaf'],
    prepDays: 2,
    sortOrder: 1,
  },
  {
    id: 'prod-milk-bread',
    slug: 'soft-milk-bread',
    name: 'Soft Milk Bread',
    categoryId: 'cat-breads',
    description:
      'Pillowy, faintly sweet, and made for tearing apart. Toast it, butter it, or eat it straight from the bag on the way home.',
    price: 240,
    image: image('photo-1549931319-a545dcf3bc73'),
    variants: [],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['soft', 'whole loaf'],
    sortOrder: 2,
  },
  {
    id: 'prod-babka',
    slug: 'cinnamon-babka',
    name: 'Cinnamon Babka',
    categoryId: 'cat-breads',
    description:
      'Buttery dough twisted with cinnamon sugar and a little dark chocolate. The edges caramelize; the middle stays soft.',
    story:
      'This is the bake that started the DearBake table. Joyce makes it in small batches because the braid needs time and a patient hand.',
    price: 480,
    image: image('photo-1587241321921-91a834d6d191'),
    gallery: [image('photo-1509365465985-25d11c17e812')],
    variants: [
      { id: 'babka-classic', name: 'Classic cinnamon', priceDelta: 0 },
      { id: 'babka-chocolate', name: 'Dark chocolate', priceDelta: 40 },
      { id: 'babka-ube', name: 'Ube halaya', priceDelta: 40 },
    ],
    available: true,
    featured: true,
    bestSeller: true,
    tags: ['bestseller', 'good for sharing'],
    prepDays: 1,
    sortOrder: 3,
  },
  {
    id: 'prod-focaccia',
    slug: 'rosemary-focaccia',
    name: 'Rosemary Focaccia',
    categoryId: 'cat-breads',
    description:
      'Olive oil, flaky salt, and rosemary from the window box. Dimpled, golden, and dangerously easy to finish in one sitting.',
    price: 280,
    image: image('photo-1608198093002-ad4e005484ec'),
    variants: [],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['olive oil', 'savoury'],
    sortOrder: 4,
  },
  {
    id: 'prod-basque',
    slug: 'basque-burnt-cheesecake',
    name: 'Basque Burnt Cheesecake',
    categoryId: 'cat-cakes',
    description:
      'Deeply caramelized on top, molten in the middle, and barely sweet. The kind of cake that makes a room go quiet.',
    story:
      'We bake it hot and fast so the top catches and the center stays custardy. It is best at room temperature, with a strong cup of coffee.',
    price: 650,
    image: image('photo-1533134242443-d4fd215305ad'),
    gallery: [image('photo-1565958011703-44f9829ba187')],
    variants: [
      { id: 'basque-6', name: '6-inch', priceDelta: 0 },
      { id: 'basque-8', name: '8-inch', priceDelta: 300 },
    ],
    available: true,
    featured: true,
    bestSeller: true,
    tags: ['bestseller', 'contains dairy'],
    prepDays: 1,
    sortOrder: 5,
  },
  {
    id: 'prod-chocolate-cake',
    slug: 'chocolate-fudge-cake',
    name: 'Chocolate Fudge Cake',
    categoryId: 'cat-cakes',
    description:
      'Dark cocoa sponge, silky fudge frosting, and just enough salt to keep it honest. A proper birthday cake.',
    price: 750,
    image: image('photo-1578985545062-69928b1d9587'),
    variants: [
      { id: 'choco-6', name: '6-inch', priceDelta: 0 },
      { id: 'choco-8', name: '8-inch', priceDelta: 350 },
    ],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['celebration', 'contains dairy'],
    sortOrder: 6,
  },
  {
    id: 'prod-chiffon',
    slug: 'pandan-chiffon-cake',
    name: 'Pandan Chiffon Cake',
    categoryId: 'cat-cakes',
    description:
      'Light as a pillow, fragrant with pandan, and finished with a soft cloud of whipped cream. A merienda classic.',
    price: 550,
    image: image('photo-1565958011703-44f9829ba187'),
    variants: [
      { id: 'chiffon-pandan', name: 'Pandan', priceDelta: 0 },
      { id: 'chiffon-vanilla', name: 'Vanilla', priceDelta: 0 },
    ],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['light', 'merienda'],
    sortOrder: 7,
  },
  {
    id: 'prod-strawberry',
    slug: 'strawberry-shortcake',
    name: 'Strawberry Shortcake',
    categoryId: 'cat-cakes',
    description:
      'Soft sponge, macerated strawberries, and barely sweet cream. Made only when the strawberries are worth it.',
    price: 850,
    image: image('photo-1464305795204-6f5bbfc7fb81'),
    variants: [
      { id: 'strawberry-6', name: '6-inch', priceDelta: 0 },
      { id: 'strawberry-8', name: '8-inch', priceDelta: 400 },
    ],
    available: false,
    featured: false,
    bestSeller: false,
    tags: ['seasonal', 'contains dairy'],
    sortOrder: 8,
  },
  {
    id: 'prod-cookies',
    slug: 'brown-butter-chocolate-chip-cookies',
    name: 'Brown Butter Chocolate Chip Cookies',
    categoryId: 'cat-cookies',
    description:
      'Crisp at the edge, soft in the middle, and full of dark chocolate. Browned butter does the heavy lifting.',
    price: 280,
    image: image('photo-1499636136210-6f4ee915583e'),
    variants: [
      { id: 'cookies-6', name: 'Box of 6', priceDelta: 0 },
      { id: 'cookies-12', name: 'Box of 12', priceDelta: 240 },
    ],
    available: true,
    featured: true,
    bestSeller: true,
    tags: ['bestseller', 'good for sharing'],
    sortOrder: 9,
  },
  {
    id: 'prod-crinkles',
    slug: 'red-velvet-crinkles',
    name: 'Red Velvet Crinkles',
    categoryId: 'cat-cookies',
    description:
      'Cracked sugar tops, a soft cocoa crumb, and a cream cheese surprise in the middle. Dangerous in a box.',
    price: 260,
    image: image('photo-1621303837174-89787a7d4729'),
    variants: [
      { id: 'crinkles-8', name: 'Box of 8', priceDelta: 0 },
      { id: 'crinkles-16', name: 'Box of 16', priceDelta: 240 },
    ],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['good for gifting', 'contains dairy'],
    sortOrder: 10,
  },
  {
    id: 'prod-shortbread',
    slug: 'lemon-shortbread',
    name: 'Lemon Shortbread',
    categoryId: 'cat-cookies',
    description:
      'Crumbly, buttery, and bright with lemon zest. The quiet hero of the cookie box.',
    price: 240,
    image: image('photo-1551024506-0bccd828d307'),
    variants: [
      { id: 'shortbread-6', name: 'Box of 6', priceDelta: 0 },
      { id: 'shortbread-12', name: 'Box of 12', priceDelta: 210 },
    ],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['citrus', 'good for gifting'],
    sortOrder: 11,
  },
  {
    id: 'prod-croissant',
    slug: 'butter-croissant',
    name: 'Butter Croissant',
    categoryId: 'cat-pastries',
    description:
      'Laminated with real butter, proved slowly, and baked until the layers shatter. Best eaten within the hour.',
    price: 120,
    image: image('photo-1555507036-ab1f4038808a'),
    variants: [],
    available: true,
    featured: true,
    bestSeller: true,
    tags: ['bestseller', 'real butter'],
    sortOrder: 12,
  },
  {
    id: 'prod-pain-au-chocolat',
    slug: 'pain-au-chocolat',
    name: 'Pain au Chocolat',
    categoryId: 'cat-pastries',
    description:
      'The same buttery lamination, wrapped around two batons of dark chocolate. A very good reason to wake up early.',
    price: 140,
    image: image('photo-1530610476181-d83430b64dcd'),
    variants: [],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['real butter', 'contains dairy'],
    sortOrder: 13,
  },
  {
    id: 'prod-turnover',
    slug: 'apple-turnover',
    name: 'Apple Turnover',
    categoryId: 'cat-pastries',
    description:
      'Spiced apples tucked into flaky pastry and finished with a crackle of sugar. A small, warm package.',
    price: 150,
    image: image('photo-1530610476181-d83430b64dcd'),
    variants: [],
    available: false,
    featured: false,
    bestSeller: false,
    tags: ['seasonal', 'contains dairy'],
    sortOrder: 14,
  },
  {
    id: 'prod-cinnamon-roll',
    slug: 'cinnamon-roll',
    name: 'Cinnamon Roll',
    categoryId: 'cat-pastries',
    description:
      'Soft enriched dough, cinnamon sugar, and a swipe of cream cheese glaze. Warm it for ten seconds. Trust us.',
    price: 130,
    image: image('photo-1509365465985-25d11c17e812'),
    variants: [],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['warm it up', 'contains dairy'],
    sortOrder: 15,
  },
  {
    id: 'prod-dearie-box',
    slug: 'the-dearie-box',
    name: 'The Dearie Box',
    categoryId: 'cat-boxes',
    description:
      'A curated box of the week’s best bakes: a loaf, a cake slice, cookies, and a pastry. Packed for sharing, or for a very good week alone.',
    story:
      'The box changes with the season. Joyce picks what came out best that morning, so no two boxes are exactly the same.',
    price: 850,
    image: image('photo-1517433670267-08bbd4be890f'),
    gallery: [image('photo-1558961363-fa8fdf82db35')],
    variants: [
      { id: 'box-regular', name: 'Regular box', priceDelta: 0 },
      { id: 'box-large', name: 'Large box', priceDelta: 350 },
    ],
    available: true,
    featured: true,
    bestSeller: true,
    tags: ['bestseller', 'good for gifting', 'curated'],
    sortOrder: 16,
  },
  {
    id: 'prod-merienda-box',
    slug: 'merienda-box',
    name: 'Merienda Box',
    categoryId: 'cat-boxes',
    description:
      'Croissants, cookies, and a small cake for the 3 p.m. slump. Designed for offices, households, and people who share.',
    price: 650,
    image: image('photo-1558961363-fa8fdf82db35'),
    variants: [],
    available: true,
    featured: false,
    bestSeller: false,
    tags: ['good for sharing', 'office'],
    sortOrder: 17,
  },
]

export const seedUsers: User[] = [
  {
    id: 'user-admin',
    name: 'Joyce Ardina',
    email: 'admin@dearbake.ph',
    phone: '09170000000',
    passwordHash: hashPassword('dearbake2026'),
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-dearie',
    name: 'Dearie Demo',
    email: 'dearie@dearbake.ph',
    phone: '09171234567',
    passwordHash: hashPassword('dearbake2026'),
    role: 'customer',
    createdAt: new Date().toISOString(),
  },
]

function findProduct(id: string) {
  const product = seedProducts.find((item) => item.id === id)
  if (!product) throw new Error(`Seed product not found: ${id}`)
  return product
}

function orderItem(productId: string, quantity: number, variantId?: string) {
  const product = findProduct(productId)
  const variant = variantId ? product.variants.find((item) => item.id === variantId) : undefined
  return {
    productId: product.id,
    name: product.name,
    variantName: variant?.name,
    unitPrice: product.price + (variant?.priceDelta ?? 0),
    quantity,
    image: product.image,
  }
}

function daysAgo(days: number, hour = 10) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

export function createSeedOrders(): Order[] {
  const { bakeDate } = getOrderingWindow()
  const preferredDate = bakeDate.toISOString()

  const buildOrder = (
    input: Omit<Order, 'subtotal' | 'total' | 'updatedAt' | 'statusHistory' | 'paymentHistory'> & {
      history?: Array<{ status: Order['orderStatus']; at: string; note?: string }>
    },
  ): Order => {
    const subtotal = input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const total = subtotal + input.deliveryFee
    return {
      ...input,
      subtotal,
      total,
      updatedAt: input.createdAt,
      statusHistory: [
        { status: 'pending', at: input.createdAt, note: 'Order received.' },
        ...(input.history ?? []),
      ],
      paymentHistory: [
        {
          status: input.paymentStatus,
          at: input.createdAt,
          note:
            input.paymentStatus === 'pending_verification'
              ? 'GCash reference submitted by customer.'
              : input.paymentStatus === 'paid'
                ? 'Verified manually by the owner.'
                : 'Awaiting payment.',
        },
      ],
    }
  }

  return [
    buildOrder({
      id: 'order-demo-1',
      reference: 'DB-DEMO-1001',
      createdAt: daysAgo(2, 14),
      customer: {
        fullName: 'Mika Santos',
        phone: '09171234567',
        email: 'mika@example.com',
        fulfillment: 'pickup',
        preferredDate,
        preferredSlot: business.pickupSchedule,
        notes: 'Please slice the babka, if possible.',
      },
      items: [orderItem('prod-babka', 1, 'babka-chocolate'), orderItem('prod-sourdough', 1)],
      deliveryFee: 0,
      paymentMethod: 'gcash',
      paymentStatus: 'pending_verification',
      orderStatus: 'pending',
      gcashReference: 'GX-8821047',
    }),
    buildOrder({
      id: 'order-demo-2',
      reference: 'DB-DEMO-1002',
      createdAt: daysAgo(1, 9),
      customer: {
        fullName: 'Paolo Reyes',
        phone: '09182223333',
        email: 'paolo@example.com',
        fulfillment: 'delivery',
        address: '45 Placeholder Avenue, Unit 8, Makati City',
        deliveryArea: 'Makati',
        preferredDate,
        preferredSlot: business.deliverySchedule,
        notes: 'Leave with the guard if I don’t answer.',
      },
      items: [orderItem('prod-cookies', 1, 'cookies-12'), orderItem('prod-croissant', 4)],
      deliveryFee: business.deliveryFee,
      paymentMethod: 'cash',
      paymentStatus: 'unpaid',
      orderStatus: 'confirmed',
      history: [
        { status: 'confirmed', at: daysAgo(1, 11), note: 'Confirmed for Saturday delivery.' },
      ],
    }),
    buildOrder({
      id: 'order-demo-3',
      reference: 'DB-DEMO-1003',
      createdAt: daysAgo(3, 16),
      customer: {
        fullName: 'Andrea Lim',
        phone: '09193334444',
        email: 'andrea@example.com',
        fulfillment: 'pickup',
        preferredDate,
        preferredSlot: business.pickupSchedule,
      },
      items: [orderItem('prod-basque', 1, 'basque-8'), orderItem('prod-shortbread', 1, 'shortbread-12')],
      deliveryFee: 0,
      paymentMethod: 'gcash',
      paymentStatus: 'paid',
      orderStatus: 'preparing',
      gcashReference: 'GX-7712093',
      history: [
        { status: 'confirmed', at: daysAgo(3, 17), note: 'Payment verified.' },
        { status: 'preparing', at: daysAgo(1, 8), note: 'In the bake queue.' },
      ],
    }),
    buildOrder({
      id: 'order-demo-4',
      reference: 'DB-DEMO-1004',
      createdAt: daysAgo(4, 12),
      customer: {
        fullName: 'Bea Cruz',
        phone: '09204445555',
        email: 'bea@example.com',
        fulfillment: 'delivery',
        address: '12 Placeholder Lane, BGC, Taguig',
        deliveryArea: 'BGC',
        preferredDate,
        preferredSlot: business.deliverySchedule,
        notes: 'Birthday gift. Please include a small note.',
      },
      items: [orderItem('prod-dearie-box', 1, 'box-large')],
      deliveryFee: business.deliveryFee,
      paymentMethod: 'gcash',
      paymentStatus: 'paid',
      orderStatus: 'ready',
      gcashReference: 'GX-6600451',
      history: [
        { status: 'confirmed', at: daysAgo(4, 13), note: 'Payment verified.' },
        { status: 'preparing', at: daysAgo(2, 9), note: 'Box being packed.' },
        { status: 'ready', at: daysAgo(1, 7), note: 'Ready for delivery.' },
      ],
    }),
    buildOrder({
      id: 'order-demo-5',
      reference: 'DB-DEMO-1005',
      createdAt: daysAgo(1, 18),
      customer: {
        fullName: 'Dearie Demo',
        phone: '09171234567',
        email: 'dearie@dearbake.ph',
        fulfillment: 'pickup',
        preferredDate,
        preferredSlot: business.pickupSchedule,
        notes: 'My first DearBake order.',
      },
      items: [orderItem('prod-cinnamon-roll', 2), orderItem('prod-milk-bread', 1)],
      deliveryFee: 0,
      paymentMethod: 'gcash',
      paymentStatus: 'pending_verification',
      orderStatus: 'pending',
      gcashReference: 'GX-9900112',
      userId: 'user-dearie',
    }),
  ]
}
