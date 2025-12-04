import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { initializeDatabase } from './utils/db.js';
import { initializeSchema } from './utils/initDb.js';

// Import routes
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import userRoutes from './routes/users.js';
import adminRoutes from './routes/admin.js';
import contactRoutes from './routes/contact.js';
import paymentRoutes from './routes/payment.js';
import reviewRoutes from './routes/reviews.js';
import customerRoutes from './routes/customers.js';
import financeRoutes from './routes/finance.js';
import contentRoutes from './routes/content.js';
import messageRoutes from './routes/messages.js';
import settingsRoutes from './routes/settings.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// MIDDLEWARE
// ============================================

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per windowMs
  message: 'Çok fazla istek gönderdiniz, lütfen daha sonra tekrar deneyin.'
});

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// CORS Configuration
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5000',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5000',
      'http://localhost',
      process.env.FRONTEND_URL
    ];
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all for testing
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
}));

// Rate limiting for API routes
app.use('/api/', limiter);

// Cache Control Headers
app.use((req, res, next) => {
  res.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.header('Pragma', 'no-cache');
  res.header('Expires', '0');
  next();
});

// Static files
app.use('/uploads', express.static('uploads'));

// ============================================
// DATABASE CONNECTION
// ============================================

// PostgreSQL (Supabase) bağlantısı
const dbConnected = await initializeDatabase();
if (dbConnected) {
  console.log('✅ Supabase PostgreSQL bağlantısı başarılı');
  // Initialize database schema
  await initializeSchema();
} else {
  console.warn('⚠️  Supabase PostgreSQL bağlantı başarısız - API sadece in-memory mode\'da çalışacak');
}

// ============================================
// API ROUTES
// ============================================

// Authentication
app.use('/api/auth', authRoutes);

// Products
app.use('/api/products', productRoutes);

// Cart
app.use('/api/cart', cartRoutes);

// Orders
app.use('/api/orders', orderRoutes);

// Users
app.use('/api/users', userRoutes);

// Admin
app.use('/api/admin', adminRoutes);

// Contact
app.use('/api/contact', contactRoutes);

// Payment
app.use('/api/payment', paymentRoutes);

// Reviews
app.use('/api/reviews', reviewRoutes);

// Customers
app.use('/api/customers', customerRoutes);

// Finance & Analytics
app.use('/api/finance', financeRoutes);

// Content Management (Banners, Announcements)
app.use('/api/content', contentRoutes);

// Messages/Contact
app.use('/api/messages', messageRoutes);

// Settings & Admin
app.use('/api/settings', settingsRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 NANPROTEX Backend API',
    version: '1.0.0',
    status: 'Active',
    timestamp: new Date(),
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      cart: '/api/cart',
      orders: '/api/orders',
      users: '/api/users',
      contact: '/api/contact',
      admin: '/api/admin',
      health: '/api/health',
      docs: '/api/docs'
    }
  });
});

// API Documentation
app.get('/api/docs', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'NANPROTEX E-Commerce API Documentation',
    version: '1.0.0',
    baseURL: 'http://localhost:5000/api',
    authentication: {
      type: 'Bearer Token',
      location: 'Authorization Header'
    },
    endpoints: {
      authentication: {
        register: 'POST /auth/register',
        login: 'POST /auth/login',
        logout: 'POST /auth/logout',
        verifyEmail: 'POST /auth/verify-email',
        resetPassword: 'POST /auth/reset-password',
        getCurrentUser: 'GET /auth/me'
      },
      products: {
        getAllProducts: 'GET /products',
        getProductById: 'GET /products/:id',
        createProduct: 'POST /products (admin)',
        updateProduct: 'PUT /products/:id (admin)',
        deleteProduct: 'DELETE /products/:id (admin)',
        searchProducts: 'GET /products/search?q=query'
      },
      cart: {
        getCart: 'GET /cart',
        addToCart: 'POST /cart',
        updateCart: 'PUT /cart/:itemId',
        removeFromCart: 'DELETE /cart/:itemId',
        clearCart: 'DELETE /cart'
      },
      orders: {
        createOrder: 'POST /orders',
        getOrders: 'GET /orders',
        getOrderById: 'GET /orders/:id',
        updateOrderStatus: 'PUT /orders/:id/status (admin)',
        cancelOrder: 'DELETE /orders/:id'
      },
      users: {
        getUserProfile: 'GET /users/profile',
        updateUserProfile: 'PUT /users/profile',
        getUserAddresses: 'GET /users/addresses',
        addAddress: 'POST /users/addresses'
      },
      contact: {
        sendMessage: 'POST /contact',
        getMessages: 'GET /contact (admin)'
      },
      admin: {
        dashboard: 'GET /admin/dashboard',
        users: 'GET /admin/users',
        orders: 'GET /admin/orders',
        analytics: 'GET /admin/analytics'
      }
    }
  });
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ============================================
// 404 HANDLER
// ============================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route bulunamadı',
    path: req.path
  });
});

// ============================================
// ERROR HANDLER
// ============================================

app.use((err, req, res, next) => {
  console.error('❌ Hata:', err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Sunucu hatası',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================
// SERVER START
// ============================================

app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔════════════════════════════════════════╗
║     NANPROTEX BACKEND SUNUCUSU         ║
╚════════════════════════════════════════╝

🚀 Sunucu başarıyla başladı!
📍 Port: ${PORT}
🌍 URL: http://localhost:${PORT}
📊 Veritabanı: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/nanprotex'}
🔧 Mod: ${process.env.NODE_ENV || 'development'}

✅ API hazır ve çalışıyor...
  `);
});

export default app;
