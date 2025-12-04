import express from 'express';
import { verifyAuth } from './auth.js';
import memoryStore from '../utils/memoryStore.js';

const router = express.Router();

router.get('/product/:productId', (req, res) => {
  try {
    const reviews = memoryStore.getProductReviews(parseInt(req.params.productId));
    res.json({ success: true, reviews: reviews || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Reviewler alınırken hata oluştu' });
  }
});

router.post('/', verifyAuth, (req, res) => {
  try {
    const { productId, rating, title, comment } = req.body;

    if (!productId || !rating || !title || !comment) {
      return res.status(400).json({ success: false, message: 'Tüm alanlar gereklidir' });
    }

    const review = memoryStore.createReview({
      productId: parseInt(productId),
      userId: req.user.id,
      rating,
      title,
      comment
    });

    res.status(201).json({
      success: true,
      message: 'Review eklendi',
      review
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Review eklenirken hata oluştu' });
  }
});

export default router;
