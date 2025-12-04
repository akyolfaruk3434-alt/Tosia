import express from 'express';
import { verifyAuth } from './auth.js';
import { query as dbQuery } from '../utils/db.js';

const router = express.Router();

// Verify admin middleware
const verifyAdmin = async (req, res, next) => {
  try {
    const userResult = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    if (!userResult.rows || !userResult.rows[0].is_admin) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Yetkilendirme hatası' });
  }
};

// Get dashboard statistics
router.get('/dashboard', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const TAX_RATE = 0.18;
    
    // Get totals
    const totalsResult = await dbQuery(`
      SELECT 
        COUNT(DISTINCT u.id) as total_users,
        COUNT(DISTINCT p.id) as total_products,
        COUNT(DISTINCT o.id) as total_orders,
        SUM(o.total_amount) as total_revenue
      FROM users u
      CROSS JOIN products p
      LEFT JOIN orders o ON o.user_id = u.id
      WHERE u.is_admin = false
    `);
    
    // Get today's revenue
    const todayResult = await dbQuery(`
      SELECT SUM(total_amount) as today_revenue, COUNT(*) as today_orders
      FROM orders
      WHERE DATE(created_at) = CURRENT_DATE
    `);
    
    // Get this month's revenue
    const monthResult = await dbQuery(`
      SELECT SUM(total_amount) as month_revenue, COUNT(*) as month_orders
      FROM orders
      WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)
    `);
    
    // Get recent orders
    const recentResult = await dbQuery(`
      SELECT o.id, o.total_amount, o.status, o.created_at, u.name, u.email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 10
    `);
    
    // Get top products
    const topProductsResult = await dbQuery(`
      SELECT p.id, p.name, p.price, COUNT(oi.id) as times_ordered, SUM(oi.quantity) as total_quantity
      FROM products p
      LEFT JOIN order_items oi ON p.id = oi.product_id
      GROUP BY p.id, p.name, p.price
      ORDER BY total_quantity DESC
      LIMIT 5
    `);
    
    const totals = totalsResult.rows[0];
    const today = todayResult.rows[0];
    const month = monthResult.rows[0];
    
    res.json({
      success: true,
      stats: {
        total_users: parseInt(totals.total_users || 0),
        total_products: parseInt(totals.total_products || 0),
        total_orders: parseInt(totals.total_orders || 0),
        total_revenue: parseFloat(totals.total_revenue || 0),
        today_revenue: parseFloat(today.today_revenue || 0),
        today_orders: parseInt(today.today_orders || 0),
        month_revenue: parseFloat(month.month_revenue || 0),
        month_orders: parseInt(month.month_orders || 0),
        recent_orders: recentResult.rows,
        top_products: topProductsResult.rows
      }
    });
  } catch (error) {
    console.error('Error fetching finance dashboard:', error);
    res.status(500).json({ success: false, message: 'Dashboard verileri yüklenemedi' });
  }
});

// Get revenue report
router.get('/revenue', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    let query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as orders,
        SUM(total_amount) as revenue,
        SUM(tax_amount) as tax,
        SUM(shipping_cost) as shipping
      FROM orders
      WHERE created_at >= COALESCE($1, NOW() - INTERVAL '30 days')
        AND created_at <= COALESCE($2, NOW())
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;
    
    const params = [start_date, end_date];
    const result = await dbQuery(query, params);
    
    res.json({
      success: true,
      revenue_data: result.rows,
      total_revenue: result.rows.reduce((sum, row) => sum + parseFloat(row.revenue || 0), 0),
      total_tax: result.rows.reduce((sum, row) => sum + parseFloat(row.tax || 0), 0)
    });
  } catch (error) {
    console.error('Error fetching revenue report:', error);
    res.status(500).json({ success: false, message: 'Gelir raporu yüklenemedi' });
  }
});

// Get payment status report
router.get('/payments', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(`
      SELECT 
        payment_status,
        COUNT(*) as count,
        SUM(total_amount) as total_amount,
        AVG(total_amount) as avg_amount
      FROM orders
      GROUP BY payment_status
    `);
    
    res.json({ success: true, payment_status_report: result.rows });
  } catch (error) {
    console.error('Error fetching payment report:', error);
    res.status(500).json({ success: false, message: 'Ödeme raporu yüklenemedi' });
  }
});

// Get tax report
router.get('/taxes', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(`
      SELECT 
        SUM(total_amount) as gross_revenue,
        SUM(tax_amount) as total_tax,
        COUNT(*) as total_orders,
        AVG(tax_amount) as avg_tax_per_order
      FROM orders
    `);
    
    const data = result.rows[0];
    res.json({
      success: true,
      tax_report: {
        gross_revenue: parseFloat(data.gross_revenue || 0),
        total_tax: parseFloat(data.total_tax || 0),
        net_revenue: parseFloat(data.gross_revenue || 0) - parseFloat(data.total_tax || 0),
        total_orders: parseInt(data.total_orders || 0),
        avg_tax_per_order: parseFloat(data.avg_tax_per_order || 0),
        tax_rate: 0.18
      }
    });
  } catch (error) {
    console.error('Error fetching tax report:', error);
    res.status(500).json({ success: false, message: 'Vergi raporu yüklenemedi' });
  }
});

// Get product performance report
router.get('/products', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(`
      SELECT 
        p.id, p.name, p.price, p.stock,
        COUNT(oi.id) as times_ordered,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.total_price) as total_revenue,
        AVG(p.rating) as avg_rating
      FROM products p
      LEFT JOIN order_items oi ON p.id = oi.product_id
      GROUP BY p.id, p.name, p.price, p.stock
      ORDER BY total_revenue DESC
    `);
    
    res.json({ success: true, product_performance: result.rows });
  } catch (error) {
    console.error('Error fetching product performance:', error);
    res.status(500).json({ success: false, message: 'Ürün performansı yüklenemedi' });
  }
});

export default router;
