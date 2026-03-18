import { faker } from '@faker-js/faker'
import { initDb } from './schema.js'

faker.seed(42) // reproducible data

const db = initDb()

const force = process.argv.includes('--force')
const existing = db.prepare('SELECT COUNT(*) as n FROM customers').get()
if (existing.n > 0 && !force) {
  console.log(`✓ Database already seeded (${existing.n} customers). Use --force to re-seed.`)
  process.exit(0)
}

// Clear existing data
db.exec(`
  DELETE FROM order_items;
  DELETE FROM orders;
  DELETE FROM products;
  DELETE FROM categories;
  DELETE FROM customers;
`)

console.log('Seeding database...')

// ─── Categories ──────────────────────────────────────────────────────────────
const categoryData = [
  'Electronics',
  'Clothing',
  'Home & Garden',
  'Sports',
  'Beauty',
  'Books',
  'Food & Beverage',
  'Toys',
]
const insertCat = db.prepare('INSERT INTO categories (name) VALUES (?)')
const categoryIds = {}
for (const name of categoryData) {
  const info = insertCat.run(name)
  categoryIds[name] = info.lastInsertRowid
}
console.log(`  ✓ ${categoryData.length} categories`)

// ─── Products ─────────────────────────────────────────────────────────────────
const productData = [
  // Electronics
  { name: 'MacBook Pro 14"',       category: 'Electronics',     price: 1299 },
  { name: 'iPhone 15 Pro',         category: 'Electronics',     price: 999  },
  { name: 'AirPods Pro',           category: 'Electronics',     price: 249  },
  { name: 'iPad Air',              category: 'Electronics',     price: 599  },
  { name: 'Apple Watch Series 9',  category: 'Electronics',     price: 399  },
  { name: 'Samsung 55" 4K TV',     category: 'Electronics',     price: 799  },
  { name: 'Sony WH-1000XM5',       category: 'Electronics',     price: 348  },
  // Clothing
  { name: 'Premium Hoodie',        category: 'Clothing',        price: 89   },
  { name: 'Slim Fit Jeans',        category: 'Clothing',        price: 79   },
  { name: 'Running Sneakers',      category: 'Clothing',        price: 129  },
  { name: 'Classic T-Shirt',       category: 'Clothing',        price: 35   },
  { name: 'Leather Jacket',        category: 'Clothing',        price: 299  },
  { name: 'Yoga Pants',            category: 'Clothing',        price: 68   },
  { name: 'Business Shirt',        category: 'Clothing',        price: 85   },
  // Home & Garden
  { name: 'Coffee Maker Pro',      category: 'Home & Garden',   price: 149  },
  { name: 'KitchenAid Stand Mixer',category: 'Home & Garden',   price: 349  },
  { name: 'Air Purifier HEPA',     category: 'Home & Garden',   price: 199  },
  { name: 'Robot Vacuum',          category: 'Home & Garden',   price: 399  },
  { name: 'Luxury Bedding Set',    category: 'Home & Garden',   price: 129  },
  { name: 'Cast Iron Cookware Set',category: 'Home & Garden',   price: 89   },
  { name: 'Smart Thermostat',      category: 'Home & Garden',   price: 249  },
  // Sports
  { name: 'Premium Yoga Mat',      category: 'Sports',          price: 65   },
  { name: 'Resistance Bands Set',  category: 'Sports',          price: 29   },
  { name: 'Foam Roller',           category: 'Sports',          price: 35   },
  { name: 'Adjustable Dumbbell Set', category: 'Sports',        price: 189  },
  { name: 'Weighted Jump Rope',    category: 'Sports',          price: 25   },
  { name: 'Insulated Protein Shaker', category: 'Sports',       price: 22   },
  { name: 'Gym Duffel Bag',        category: 'Sports',          price: 65   },
  // Beauty
  { name: 'Vitamin C Serum 20%',   category: 'Beauty',          price: 49   },
  { name: 'Hydrating Face Moisturizer', category: 'Beauty',     price: 38   },
  { name: 'Professional Hair Dryer', category: 'Beauty',        price: 159  },
  { name: 'Sonic Electric Toothbrush', category: 'Beauty',      price: 89   },
  { name: 'Luxury Perfume Set',    category: 'Beauty',          price: 125  },
  { name: 'SPF 50 Sunscreen',      category: 'Beauty',          price: 28   },
  // Books
  { name: 'Atomic Habits',         category: 'Books',           price: 22   },
  { name: 'The Lean Startup',      category: 'Books',           price: 18   },
  { name: 'Deep Work',             category: 'Books',           price: 19   },
  { name: 'Zero to One',           category: 'Books',           price: 20   },
  { name: 'The Psychology of Money', category: 'Books',         price: 21   },
  { name: 'Rich Dad Poor Dad',     category: 'Books',           price: 16   },
  // Food & Beverage
  { name: 'Organic Coffee Beans 1kg', category: 'Food & Beverage', price: 28 },
  { name: 'Whey Protein Powder 2lb', category: 'Food & Beverage', price: 55 },
  { name: 'Premium Matcha Powder',  category: 'Food & Beverage', price: 35 },
  { name: 'Extra Virgin Olive Oil Set', category: 'Food & Beverage', price: 45 },
  { name: 'Raw Honey Variety Pack', category: 'Food & Beverage', price: 38 },
  // Toys
  { name: 'LEGO City Fire Station', category: 'Toys',           price: 89   },
  { name: 'RC Off-Road Truck',      category: 'Toys',           price: 65   },
  { name: 'Professional Art Kit',   category: 'Toys',           price: 75   },
  { name: 'Catan Board Game',       category: 'Toys',           price: 45   },
  { name: 'Chemistry Lab Kit',      category: 'Toys',           price: 55   },
]

const insertProduct = db.prepare(
  'INSERT INTO products (name, category_id, price) VALUES (?, ?, ?)'
)
const productIds = []
for (const p of productData) {
  const info = insertProduct.run(p.name, categoryIds[p.category], p.price)
  productIds.push({ id: info.lastInsertRowid, price: p.price })
}
console.log(`  ✓ ${productData.length} products`)

// ─── Customers ────────────────────────────────────────────────────────────────
const US_STATES = [
  'CA', 'TX', 'NY', 'FL', 'WA', 'IL', 'PA', 'OH',
  'GA', 'NC', 'AZ', 'CO', 'MI', 'NV', 'OR', 'MA',
  'VA', 'NJ', 'TN', 'MN', 'SC', 'WI', 'IN', 'MO', 'MD',
]

// Weight states so CA, TX, NY, FL have more customers
const STATE_WEIGHTS = US_STATES.map((s, i) => (i < 4 ? 4 : i < 8 ? 2 : 1))
const STATE_TOTAL   = STATE_WEIGHTS.reduce((a, b) => a + b, 0)

function pickWeightedState() {
  let r = Math.random() * STATE_TOTAL
  for (let i = 0; i < US_STATES.length; i++) {
    r -= STATE_WEIGHTS[i]
    if (r <= 0) return US_STATES[i]
  }
  return US_STATES[0]
}

// Generate a date biased toward more recent (business growth)
function randomOrderDate() {
  const start = new Date('2024-01-01').getTime()
  const end   = new Date('2026-03-04').getTime()
  // Power distribution: more density near end
  const t     = Math.random() ** 0.6
  return new Date(start + t * (end - start))
}

function toIso(d) {
  return d.toISOString().slice(0, 19).replace('T', ' ')
}

const NUM_CUSTOMERS = 300
const insertCustomer = db.prepare(
  'INSERT INTO customers (name, email, state, created_at) VALUES (?, ?, ?, ?)'
)
const customerIds = []
for (let i = 0; i < NUM_CUSTOMERS; i++) {
  const createdAt = randomOrderDate()
  const firstName = faker.person.firstName()
  const lastName  = faker.person.lastName()
  const email     = faker.internet.email({ firstName, lastName, provider: 'example.com' }).toLowerCase()
  const state     = pickWeightedState()
  const info      = insertCustomer.run(
    `${firstName} ${lastName}`,
    email,
    state,
    toIso(createdAt),
  )
  customerIds.push({ id: info.lastInsertRowid, createdAt })
}
console.log(`  ✓ ${NUM_CUSTOMERS} customers`)

// ─── Orders & Order Items ─────────────────────────────────────────────────────
const NUM_ORDERS = 2800
const statuses   = ['fulfilled', 'fulfilled', 'fulfilled', 'fulfilled', 'fulfilled',
                    'pending', 'pending', 'refunded']

const insertOrder     = db.prepare(
  'INSERT INTO orders (order_number, customer_id, status, created_at) VALUES (?, ?, ?, ?)'
)
const insertOrderItem = db.prepare(
  'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)'
)

const seedOrders = db.transaction(() => {
  for (let i = 0; i < NUM_ORDERS; i++) {
    const customer    = customerIds[Math.floor(Math.random() * customerIds.length)]
    const orderDate   = randomOrderDate()
    const status      = statuses[Math.floor(Math.random() * statuses.length)]
    const orderNumber = `ORD-${String(i + 1000).padStart(5, '0')}`

    const orderInfo = insertOrder.run(orderNumber, customer.id, status, toIso(orderDate))
    const orderId   = orderInfo.lastInsertRowid

    // 1–3 items per order
    const numItems  = Math.floor(Math.random() * 3) + 1
    const usedProducts = new Set()

    for (let j = 0; j < numItems; j++) {
      let pidx
      do {
        pidx = Math.floor(Math.random() * productIds.length)
      } while (usedProducts.has(pidx))
      usedProducts.add(pidx)

      const product  = productIds[pidx]
      const quantity = Math.random() < 0.75 ? 1 : Math.floor(Math.random() * 3) + 2
      // Small price variation (±5%) to simulate discounts/variants
      const unitPrice = Math.round(product.price * (0.95 + Math.random() * 0.1) * 100) / 100

      insertOrderItem.run(orderId, product.id, quantity, unitPrice)
    }
  }
})

seedOrders()
console.log(`  ✓ ${NUM_ORDERS} orders with line items`)

console.log('\n🌱  Seed complete!\n')
