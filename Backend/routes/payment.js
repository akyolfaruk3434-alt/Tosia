import express from 'express';
import Stripe from 'stripe';
import dotenv from 'dotenv';
import { verifyToken } from '../middleware/auth.js';

dotenv.config();
const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_demo_key');

// ============================================
// POST /api/payment/create-checkout-session
// Create Stripe checkout session
// ============================================
router.post('/create-checkout-session', verifyToken, async (req, res) => {
  try {
    const { items, totalAmount, userEmail } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Sepetiniz boş' });
    }

    // Stripe line items
    const line_items = items.map(item => ({
      price_data: {
        currency: 'try',
        product_data: {
          name: item.name,
          images: [item.image || 'https://via.placeholder.com/200']
        },
        unit_amount: Math.round(item.price * 100) // Convert to cents
      },
      quantity: item.quantity
    }));

    // Create session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: line_items,
      mode: 'payment',
      success_url: process.env.FRONTEND_URL + '/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: process.env.FRONTEND_URL + '/cart',
      customer_email: userEmail,
      metadata: {
        userId: req.user.id,
        orderId: req.body.orderId || 'pending'
      }
    });

    res.status(200).json({
      success: true,
      sessionId: session.id,
      url: session.url
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ message: 'Ödeme oturumu oluşturulamadı', error: error.message });
  }
});

// ============================================
// GET /api/payment/session/:sessionId
// Get checkout session details
// ============================================
router.get('/session/:sessionId', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);

    res.status(200).json({
      success: true,
      session: {
        id: session.id,
        status: session.payment_status,
        customer_email: session.customer_email,
        total: session.amount_total / 100,
        currency: session.currency
      }
    });
  } catch (error) {
    console.error('Session retrieve error:', error);
    res.status(500).json({ message: 'Oturum alınamadı', error: error.message });
  }
});

// ============================================
// POST /api/payment/webhook
// Stripe webhook for payment confirmation
// ============================================
router.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test'
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.sendStatus(400);
  }

  // Handle events
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      console.log('✅ Payment successful:', session.id);
      // Update order status in database
      // Order.findByIdAndUpdate(session.metadata.orderId, { status: 'paid' });
      break;

    case 'charge.failed':
      console.log('❌ Charge failed:', event.data.object);
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.sendStatus(200);
});

// ============================================
// POST /api/payment/intent
// Create payment intent (for custom payment form)
// ============================================
router.post('/intent', verifyToken, async (req, res) => {
  try {
    const { amount, currency = 'try' } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Geçersiz tutar' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: currency,
      payment_method_types: ['card'],
      metadata: {
        userId: req.user.id
      }
    });

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      intentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Payment intent error:', error);
    res.status(500).json({ message: 'Ödeme niyeti oluşturulamadı', error: error.message });
  }
});

export default router;
