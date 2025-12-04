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

// Get all customers (admin only)
router.get('/', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(`
      SELECT u.id, u.email, u.name, u.phone, u.address, u.city, u.country,
             u.is_verified, u.created_at, 
             COUNT(o.id) as total_orders, SUM(o.total_amount) as total_spent
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      WHERE u.is_admin = false
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    
    res.json({ success: true, customers: result.rows });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ success: false, message: 'Müşteriler yüklenemedi' });
  }
});

// Get customer details (admin only)
router.get('/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get user info
    const userResult = await dbQuery(
      `SELECT * FROM users WHERE id = $1 AND is_admin = false`,
      [id]
    );
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Müşteri bulunamadı' });
    }
    
    const customer = userResult.rows[0];
    
    // Get customer's orders
    const ordersResult = await dbQuery(
      `SELECT id, total_amount, status, payment_status, created_at
       FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [id]
    );
    
    // Get customer's reviews
    const reviewsResult = await dbQuery(
      `SELECT r.id, r.rating, r.comment, p.name, r.created_at
       FROM reviews r
       LEFT JOIN products p ON r.product_id = p.id
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC`,
      [id]
    );
    
    res.json({ 
      success: true, 
      customer: {
        ...customer,
        orders: ordersResult.rows,
        reviews: reviewsResult.rows,
        total_orders: ordersResult.rows.length,
        total_spent: ordersResult.rows.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0)
      }
    });
  } catch (error) {
    console.error('Error fetching customer details:', error);
    res.status(500).json({ success: false, message: 'Müşteri detayları yüklenemedi' });
  }
});

// Update customer info (admin only)
router.put('/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, address, city, country, postal_code } = req.body;
    
    const result = await dbQuery(
      `UPDATE users 
       SET name = COALESCE($1, name),
           phone = COALESCE($2, phone),
           address = COALESCE($3, address),
           city = COALESCE($4, city),
           country = COALESCE($5, country),
           postal_code = COALESCE($6, postal_code),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7 AND is_admin = false
       RETURNING *`,
      [name, phone, address, city, country, postal_code, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Müşteri bulunamadı' });
    }
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'UPDATE_CUSTOMER', 'users', id, JSON.stringify(req.body)]
    );
    
    res.json({ success: true, customer: result.rows[0], message: 'Müşteri bilgileri güncellendi' });
  } catch (error) {
    console.error('Error updating customer:', error);
    res.status(500).json({ success: false, message: 'Müşteri güncellenemedi' });
  }
});

// Get customer statistics (admin only)
router.get('/stats/overview', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(`
      SELECT 
        COUNT(DISTINCT u.id) as total_customers,
        COUNT(DISTINCT o.id) as total_orders,
        AVG(o.total_amount) as average_order_value,
        SUM(o.total_amount) as total_revenue,
        COUNT(DISTINCT CASE WHEN u.created_at > NOW() - INTERVAL '30 days' THEN u.id END) as new_customers_30days
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      WHERE u.is_admin = false
    `);
    
    res.json({ success: true, stats: result.rows[0] });
  } catch (error) {
    console.error('Error fetching customer stats:', error);
    res.status(500).json({ success: false, message: 'İstatistikler yüklenemedi' });
  }
});

export default router;
