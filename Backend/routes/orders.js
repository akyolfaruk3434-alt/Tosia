import express from 'express';
import { body, validationResult } from 'express-validator';
import { verifyAuth } from './auth.js';
import { query as dbQuery } from '../utils/db.js';
import { sendOrderConfirmationEmail, sendShipmentNotification } from '../utils/emailService.js';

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

// Get all orders (admin) or user's orders
router.get('/', verifyAuth, async (req, res) => {
  try {
    let query = `
      SELECT o.id, o.user_id, o.total_amount, o.tax_amount, o.shipping_cost,
             o.status, o.payment_status, o.shipping_address, o.customer_name,
             o.customer_email, o.tracking_number, o.created_at, o.updated_at,
             COUNT(oi.id) as item_count, u.name, u.email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
    `;
    
    let params = [];
    
    // If not admin, only show user's orders
    const adminCheck = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    if (!adminCheck.rows[0].is_admin) {
      query += ` WHERE o.user_id = $1`;
      params = [req.user.id];
    }
    
    query += ` GROUP BY o.id, u.name, u.email ORDER BY o.created_at DESC`;
    
    const result = await dbQuery(query, params);
    res.json({ success: true, orders: result.rows });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Siparişler yüklenemedi' });
  }
});

// Get order details
router.get('/:id', verifyAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const orderResult = await dbQuery(
      `SELECT o.*, u.name, u.email, u.phone, u.address, u.city, u.country
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = $1`,
      [id]
    );
    
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Sipariş bulunamadı' });
    }
    
    const order = orderResult.rows[0];
    
    // Check authorization
    const adminCheck = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    if (!adminCheck.rows[0].is_admin && order.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }
    
    // Get order items
    const itemsResult = await dbQuery(
      `SELECT oi.*, p.name, p.sku
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = $1`,
      [id]
    );
    
    res.json({ success: true, order: { ...order, items: itemsResult.rows } });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ success: false, message: 'Sipariş yüklenemedi' });
  }
});

// Create order
router.post('/', verifyAuth, async (req, res) => {
  try {
    const { items, total_amount, tax_amount, shipping_cost, shipping_address, customer_name, customer_email, customer_phone } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Sipariş ürünleri gereklidir' });
    }
    
    // STOK KONTROL - Check inventory for all items first
    const insufficientStock = [];
    for (const item of items) {
      const stockResult = await dbQuery(
        'SELECT id, name, stock FROM products WHERE id = $1',
        [item.product_id]
      );
      
      if (stockResult.rows.length === 0) {
        return res.status(400).json({ 
          success: false, 
          message: `Ürün bulunamadı (ID: ${item.product_id})` 
        });
      }
      
      const product = stockResult.rows[0];
      if (product.stock < item.quantity) {
        insufficientStock.push({
          product_id: item.product_id,
          name: product.name,
          available: product.stock,
          requested: item.quantity
        });
      }
    }
    
    // If insufficient stock, return error
    if (insufficientStock.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Yetersiz stok',
        insufficientStock
      });
    }
    
    // Create order
    const orderResult = await dbQuery(
      `INSERT INTO orders (user_id, total_amount, tax_amount, shipping_cost, status, shipping_address, customer_name, customer_email, customer_phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [req.user.id, total_amount, tax_amount, shipping_cost, 'pending', shipping_address, customer_name, customer_email, customer_phone]
    );
    
    const order = orderResult.rows[0];
    
    // Insert order items and UPDATE STOCK
    for (const item of items) {
      // Insert order item
      await dbQuery(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, item.product_id, item.quantity, item.price, item.quantity * item.price]
      );
      
      // STOK AZALT
      await dbQuery(
        `UPDATE products SET stock = stock - $1 WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'CREATE_ORDER', 'orders', order.id, JSON.stringify({ items_count: items.length, total: total_amount })]
    );
    
    // SEND ORDER CONFIRMATION EMAIL
    try {
      await sendOrderConfirmationEmail(customer_email || customer_name, {
        order_id: order.id,
        customer_name,
        total_amount,
        tax_amount,
        shipping_cost,
        items: items.map(item => ({
          quantity: item.quantity,
          price: item.price,
          total: item.quantity * item.price
        }))
      });
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      // Email hatası order oluşturmayı engellemesin
    }
    
    res.status(201).json({ success: true, order, message: 'Sipariş oluşturuldu' });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Sipariş oluşturulamadı' });
  }
});

// Update order status (admin only)
router.put('/:id/status', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, payment_status, tracking_number, notes } = req.body;
    
    const result = await dbQuery(
      `UPDATE orders 
       SET status = COALESCE($1, status),
           payment_status = COALESCE($2, payment_status),
           tracking_number = COALESCE($3, tracking_number),
           notes = COALESCE($4, notes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [status, payment_status, tracking_number, notes, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Sipariş bulunamadı' });
    }
    
    const updatedOrder = result.rows[0];
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'UPDATE_ORDER', 'orders', id, JSON.stringify({ status, payment_status })]
    );
    
    // SEND SHIPMENT EMAIL IF STATUS CHANGED TO SHIPPED
    try {
      if (status === 'shipped' && updatedOrder.customer_email) {
        await sendShipmentNotification(updatedOrder.customer_email, {
          order_id: updatedOrder.id,
          customer_name: updatedOrder.customer_name,
          tracking_number: tracking_number
        });
      }
    } catch (emailError) {
      console.error('Shipment email error:', emailError);
    }
    
    res.json({ success: true, order: updatedOrder, message: 'Sipariş güncellendi' });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ success: false, message: 'Sipariş güncellenemedi' });
  }
});

// Delete order (admin only)
router.delete('/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Delete order items first
    await dbQuery('DELETE FROM order_items WHERE order_id = $1', [id]);
    
    // Delete order
    const result = await dbQuery('DELETE FROM orders WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Sipariş bulunamadı' });
    }
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, 'DELETE_ORDER', 'orders', id]
    );
    
    res.json({ success: true, message: 'Sipariş silindi' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ success: false, message: 'Sipariş silinemedi' });
  }
});

// Cancel order
router.post('/:id/cancel', verifyAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const orderResult = await dbQuery('SELECT user_id FROM orders WHERE id = $1', [id]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Sipariş bulunamadı' });
    }
    
    if (orderResult.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }
    
    const result = await dbQuery(
      `UPDATE orders SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
      [id]
    );
    
    res.json({ success: true, order: result.rows[0], message: 'Sipariş iptal edildi' });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ success: false, message: 'Sipariş iptal edilemedi' });
  }
});

export default router;
