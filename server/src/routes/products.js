import { Router } from 'express'

const router = Router()

// GET /api/products/top  — top 10 products by revenue
router.get('/top', (req, res) => {
  const db = req.db

  const rows = db.prepare(`
    SELECT
      p.id,
      p.name,
      cat.name                                    AS category,
      ROUND(SUM(oi.quantity * oi.unit_price), 2)  AS revenue,
      SUM(oi.quantity)                             AS units_sold,
      ROUND(AVG(oi.unit_price), 2)                AS avg_price
    FROM products    p
    JOIN categories  cat ON cat.id    = p.category_id
    JOIN order_items oi  ON oi.product_id = p.id
    JOIN orders      o   ON o.id      = oi.order_id
    WHERE o.status != 'refunded'
    GROUP BY p.id
    ORDER BY revenue DESC
    LIMIT 10
  `).all()

  res.json(rows)
})

export default router
