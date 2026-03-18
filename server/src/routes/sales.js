import { Router } from 'express'

const router = Router()

// GET /api/sales/by-category
router.get('/by-category', (req, res) => {
  const db = req.db

  const rows = db.prepare(`
    SELECT
      cat.name                                    AS category,
      ROUND(SUM(oi.quantity * oi.unit_price), 2)  AS revenue
    FROM order_items oi
    JOIN products   p   ON p.id   = oi.product_id
    JOIN categories cat ON cat.id = p.category_id
    JOIN orders     o   ON o.id   = oi.order_id
    WHERE o.status != 'refunded'
    GROUP BY cat.id
    ORDER BY revenue DESC
  `).all()

  res.json(rows)
})

// GET /api/sales/by-region
router.get('/by-region', (req, res) => {
  const db = req.db

  const rows = db.prepare(`
    SELECT
      c.state,
      ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue,
      COUNT(DISTINCT o.id)                        AS orders
    FROM orders o
    JOIN customers  c  ON c.id  = o.customer_id
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.status != 'refunded'
    GROUP BY c.state
    ORDER BY revenue DESC
  `).all()

  res.json(rows)
})

export default router
