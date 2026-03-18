import { Router } from 'express'

const router = Router()

// GET /api/transactions?page=1&pageSize=15&search=&status=
router.get('/', (req, res) => {
  const db       = req.db
  const page     = Math.max(1, parseInt(req.query.page)     || 1)
  const pageSize = Math.min(100, parseInt(req.query.pageSize) || 15)
  const search   = (req.query.search ?? '').trim()
  const status   = (req.query.status ?? '').trim()
  const offset   = (page - 1) * pageSize

  const searchLike = search ? `%${search}%` : null

  // Build dynamic WHERE clause
  const conditions = []
  const params     = []

  if (search) {
    conditions.push(`(
      c.name         LIKE ? OR
      c.email        LIKE ? OR
      o.order_number LIKE ? OR
      p.name         LIKE ?
    )`)
    params.push(searchLike, searchLike, searchLike, searchLike)
  }

  if (status) {
    conditions.push('o.status = ?')
    params.push(status)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const baseQuery = `
    FROM orders      o
    JOIN customers   c  ON c.id           = o.customer_id
    JOIN order_items oi ON oi.order_id    = o.id
    JOIN products    p  ON p.id           = oi.product_id
    ${where}
  `

  const total = db.prepare(`SELECT COUNT(*) AS n ${baseQuery}`)
                  .get(...params).n

  const rows = db.prepare(`
    SELECT
      (o.id * 1000 + oi.id)                       AS id,
      o.order_number,
      c.name                                       AS customer_name,
      c.email                                      AS customer_email,
      p.name                                       AS product_name,
      ROUND(oi.quantity * oi.unit_price, 2)        AS amount,
      o.status,
      c.state,
      o.created_at
    ${baseQuery}
    ORDER BY o.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset)

  res.json({
    data:     rows,
    total,
    page,
    pageSize,
  })
})

export default router
