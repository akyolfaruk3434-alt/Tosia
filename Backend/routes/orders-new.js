import express from 'express';
import { body, query, validationResult } from 'express-validator';
import { verifyAuth } from './auth.js';
import memoryStore from '../utils/memoryStore.js';

const router = express.Router();

// Check admin role
const checkAdmin = (req, res, next) => {
  const user = memoryStore.findUser({ _id: req.user.id });
  if (!user || !user.isAdmin) {
    return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
  }
  next();
};

// @route   GET /api/orders
// @desc    Get all orders for user
// @access  Private
router.get('/', verifyAuth, (req, res) => {
  try {
    const orders = memoryStore.getUserOrders(req.user.id);
    res.status(200).json({
      success: true,
      orders: orders || []
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Siparişler alınırken hata oluştu' });
  }
});

// @route   GET /api/orders/my
// @desc    Get user's orders (alias for /)
// @access  Private
router.get('/my', verifyAuth, (req, res) => {
  try {
    const orders = memoryStore.getUserOrders(req.user.id);
    res.status(200).json({
      success: true,
      orders: orders || []
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Siparişler alınırken hata oluştu' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order details
// @access  Private
router.get('/:id', verifyAuth, (req, res) => {
  try {
    const order = memoryStore.findOrder(parseInt(req.params.id));
    if (!order) {
      return res.status(404).json({ success: false, message: 'Sipariş bulunamadı' });
    }

    // Check if user owns this order
    if (order.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Bu siparişe erişim izniniz yok' });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sipariş alınırken hata oluştu' });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post(
  '/',
  verifyAuth,
  [
    body('items', 'Sipariş ürünleri gereklidir').isArray().notEmpty(),
    body('paymentMethod', 'Ödeme yöntemi gereklidir').optional().isString(),
    body('totalAmount', 'Toplam tutar gereklidir').optional().isFloat({ min: 0 })
  ],
  (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false,
          message: errors.array()[0]?.msg || 'Doğrulama hatası',
          errors: errors.array() 
        });
      }

      const { items, paymentMethod, totalAmount } = req.body;

      const order = memoryStore.createOrder({
        userId: req.user.id,
        items: items || [],
        paymentMethod: paymentMethod || 'credit-card',
        totalAmount: totalAmount || 0,
        status: 'pending'
      });

      res.status(201).json({
        success: true,
        message: 'Sipariş başarıyla oluşturuldu',
        order
      });
    } catch (error) {
      console.error('Error creating order:', error);
      res.status(500).json({ success: false, message: 'Sipariş oluşturulurken hata oluştu' });
    }
  }
);

// @route   POST /api/orders/:id/cancel
// @desc    Cancel order
// @access  Private
router.post('/:id/cancel', verifyAuth, (req, res) => {
  try {
    const order = memoryStore.findOrder(parseInt(req.params.id));
    if (!order) {
      return res.status(404).json({ success: false, message: 'Sipariş bulunamadı' });
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Bu siparişe erişim izniniz yok' });
    }

    memoryStore.updateOrderStatus(parseInt(req.params.id), 'cancelled');

    res.status(200).json({
      success: true,
      message: 'Sipariş iptal edildi'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sipariş iptal edilirken hata oluştu' });
  }
});

// Admin routes
router.get('/admin/all', verifyAuth, checkAdmin, (req, res) => {
  try {
    const orders = memoryStore.orders || [];
    res.status(200).json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Siparişler alınırken hata oluştu' });
  }
});

router.put(
  '/:id/status',
  verifyAuth,
  checkAdmin,
  [body('status', 'Sipariş durumu gereklidir').isString()],
  (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const order = memoryStore.updateOrderStatus(parseInt(req.params.id), req.body.status);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Sipariş bulunamadı' });
      }

      res.status(200).json({
        success: true,
        message: 'Sipariş durumu güncellendi',
        order
      });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Sipariş durumu güncellenirken hata oluştu' });
    }
  }
);

export default router;
