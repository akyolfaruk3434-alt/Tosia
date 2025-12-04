import express from 'express';
import { verifyAuth } from './auth.js';

const router = express.Router();

// Simple cart endpoints (mostly handled client-side with localStorage)
router.get('/', verifyAuth, (req, res) => {
  res.json({ success: true, cart: [] });
});

router.post('/', verifyAuth, (req, res) => {
  res.json({ success: true, message: 'Ürün sepete eklendi' });
});

export default router;
