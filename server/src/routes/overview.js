import { Router } from 'express'

const router = Router()

// GET /api/overview/kpis
router.get('/kpis', (req, res) => {
  const db = req.db

  const row = db.prepare(`
    WITH
      cur_rev AS (
        SELECT COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS val
        FROM orders o JOIN order_items oi ON oi.order_id = o.id
        WHERE o.status != 'refunded'
          AND o.created_at >= date('now', 'start of month')
          AND o.created_at <  date('now', 'start of month', '+1 month')
      ),
      prev_rev AS (
        SELECT COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS val
        FROM orders o JOIN order_items oi ON oi.order_id = o.id
        WHERE o.status != 'refunded'
          AND o.created_at >= date('now', 'start of month', '-1 month')
          AND o.created_at <  date('now', 'start of month')
      ),
      cur_orders AS (
        SELECT COUNT(*) AS val FROM orders
        WHERE created_at >= date('now', 'start of month')
          AND created_at <  date('now', 'start of month', '+1 month')
      ),
      prev_orders AS (
        SELECT COUNT(*) AS val FROM orders
        WHERE created_at >= date('now', 'start of month', '-1 month')
          AND created_at <  date('now', 'start of month')
      ),
      cust_total AS (SELECT COUNT(*) AS val FROM customers),
      cust_new AS (
        SELECT COUNT(*) AS val FROM customers
        WHERE created_at >= date('now', 'start of month')
          AND created_at <  date('now', 'start of month', '+1 month')
      )
    SELECT
      ROUND(cur_rev.val,   2)  AS revenue_mtd,
      ROUND(prev_rev.val,  2)  AS revenue_prev_mtd,
      cur_orders.val           AS orders_mtd,
      prev_orders.val          AS orders_prev_mtd,
      CASE WHEN cur_orders.val  > 0
           THEN ROUND(cur_rev.val  / cur_orders.val,  2) ELSE 0 END AS aov,
      CASE WHEN prev_orders.val > 0
           THEN ROUND(prev_rev.val / prev_orders.val, 2) ELSE 0 END AS aov_prev,
      cust_total.val           AS customers_total,
      cust_new.val             AS customers_new_mtd
    FROM cur_rev, prev_rev, cur_orders, prev_orders, cust_total, cust_new
  `).get()

  res.json(row)
})

// GET /api/overview/revenue?period=7d|30d|90d|ytd
router.get('/revenue', (req, res) => {
  const db     = req.db
  const period = req.query.period ?? '30d'

  let since, groupFormat, labelFormat

  switch (period) {
    case '7d':
      since       = "date('now', '-7 days')"
      groupFormat = '%Y-%m-%d'
      labelFormat = '%b %d'
      break
    case '90d':
      since       = "date('now', '-90 days')"
      groupFormat = '%Y-%m-%d'
      labelFormat = '%b %d'
      break
    case 'ytd':
      since       = "date('now', 'start of year')"
      groupFormat = '%Y-%m'
      labelFormat = '%b'
      break
    default: // 30d
      since       = "date('now', '-30 days')"
      groupFormat = '%Y-%m-%d'
      labelFormat = '%b %d'
  }

  const rows = db.prepare(`
    SELECT
      strftime('${labelFormat}', o.created_at)        AS date,
      ROUND(SUM(oi.quantity * oi.unit_price), 2)      AS revenue,
      COUNT(DISTINCT o.id)                             AS orders
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.status != 'refunded'
      AND o.created_at >= ${since}
    GROUP BY strftime('${groupFormat}', o.created_at)
    ORDER BY strftime('${groupFormat}', o.created_at)
  `).all()

  res.json(rows)
})

// GET /api/overview/order-status
router.get('/order-status', (req, res) => {
  const db = req.db

  const rows = db.prepare(`
    SELECT
      o.status,
      COUNT(*)                                           AS count,
      ROUND(COALESCE(SUM(oi.quantity * oi.unit_price), 0), 2) AS revenue
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    GROUP BY o.status
    ORDER BY count DESC
  `).all()

  res.json(rows)
})

export default router
