import { Router } from 'express'

const router = Router()

// GET /api/customers/types  — new vs returning, last 12 complete months
router.get('/types', (req, res) => {
  const db = req.db

  const rows = db.prepare(`
    WITH first_order AS (
      SELECT customer_id, MIN(created_at) AS first_date
      FROM orders
      GROUP BY customer_id
    ),
    monthly_activity AS (
      SELECT
        strftime('%Y-%m',    o.created_at)  AS month_key,
        strftime('%b ''%y',  o.created_at)  AS month_label,
        o.customer_id,
        CASE
          WHEN strftime('%Y-%m', fo.first_date) = strftime('%Y-%m', o.created_at)
          THEN 1 ELSE 0
        END AS is_new
      FROM orders o
      JOIN first_order fo ON fo.customer_id = o.customer_id
      WHERE o.created_at >= date('now', '-13 months')
        AND o.created_at <  date('now', 'start of month')
      GROUP BY month_key, o.customer_id
    )
    SELECT
      month_key,
      month_label                     AS month,
      SUM(is_new)                     AS new_customers,
      SUM(1 - is_new)                 AS returning_customers
    FROM monthly_activity
    GROUP BY month_key
    ORDER BY month_key
  `).all()

  res.json(rows)
})

// GET /api/customers/top  — top 10 by lifetime revenue
router.get('/top', (req, res) => {
  const db = req.db

  const rows = db.prepare(`
    SELECT
      c.id,
      c.name,
      c.email,
      ROUND(SUM(oi.quantity * oi.unit_price), 2) AS total_spent,
      COUNT(DISTINCT o.id)                        AS orders,
      MAX(o.created_at)                           AS last_order_date
    FROM customers c
    JOIN orders      o  ON o.customer_id  = c.id
    JOIN order_items oi ON oi.order_id    = o.id
    WHERE o.status != 'refunded'
    GROUP BY c.id
    ORDER BY total_spent DESC
    LIMIT 10
  `).all()

  res.json(rows)
})

// GET /api/customers/clv  — lifetime value distribution buckets
router.get('/clv', (req, res) => {
  const db = req.db

  const rows = db.prepare(`
    WITH totals AS (
      SELECT
        c.id,
        ROUND(COALESCE(SUM(oi.quantity * oi.unit_price), 0), 2) AS total_spent
      FROM customers c
      LEFT JOIN orders      o  ON o.customer_id = c.id AND o.status != 'refunded'
      LEFT JOIN order_items oi ON oi.order_id   = o.id
      GROUP BY c.id
    )
    SELECT
      bucket,
      COUNT(*) AS count
    FROM (
      SELECT
        CASE
          WHEN total_spent = 0    THEN '1_No Orders'
          WHEN total_spent < 100  THEN '2_$0–$100'
          WHEN total_spent < 500  THEN '3_$100–$500'
          WHEN total_spent < 1000 THEN '4_$500–$1k'
          WHEN total_spent < 2500 THEN '5_$1k–$2.5k'
          ELSE                         '6_$2.5k+'
        END AS bucket
      FROM totals
    )
    GROUP BY bucket
    ORDER BY bucket
  `).all()

  // Strip the sort prefix from bucket label
  const cleaned = rows.map(r => ({ ...r, bucket: r.bucket.replace(/^\d_/, '') }))
  res.json(cleaned)
})

export default router
