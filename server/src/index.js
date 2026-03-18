import express from 'express'
import cors from 'cors'
import { initDb } from './db/schema.js'
import overviewRouter from './routes/overview.js'
import salesRouter from './routes/sales.js'
import customersRouter from './routes/customers.js'
import productsRouter from './routes/products.js'
import transactionsRouter from './routes/transactions.js'

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Initialise DB (creates file + tables if missing)
const db = initDb()

// Make db available via req.db
app.use((req, _res, next) => { req.db = db; next() })

// Routes
app.use('/api/overview',     overviewRouter)
app.use('/api/sales',        salesRouter)
app.use('/api/customers',    customersRouter)
app.use('/api/products',     productsRouter)
app.use('/api/transactions', transactionsRouter)

// Health check
app.get('/api/health', (_req, res) => res.json({ ok: true, ts: new Date().toISOString() }))

app.listen(PORT, () => {
  console.log(`\n🚀  StoreIQ API running on http://localhost:${PORT}\n`)
})

export default app
