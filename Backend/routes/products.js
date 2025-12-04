import express from 'express';
import { body, query, validationResult } from 'express-validator';
import { verifyAuth } from './auth.js';
import { query as dbQuery } from '../utils/db.js';
import memoryStore from '../utils/memoryStore.js';

const router = express.Router();

// ============================================
// MIDDLEWARE
// ============================================

// Check admin role
const checkAdmin = async (req, res, next) => {
  try {
    // Get user from database
    const result = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    
    if (!result.rows || result.rows.length === 0 || !result.rows[0].is_admin) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Yetki kontrol sırasında hata oluştu' });
  }
};

// ============================================
// ROUTES
// ============================================

// @route   GET /api/products
// @desc    Get all products with filters and pagination
// @access  Public
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('category').optional().trim(),
    query('search').optional().trim(),
    query('sortBy').optional().trim(),
    query('minPrice').optional().isFloat({ min: 0 }).toFloat(),
    query('maxPrice').optional().isFloat({ min: 0 }).toFloat(),
    query('rating').optional().isFloat({ min: 0, max: 5 }).toFloat()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const page = req.query.page || 1;
      const limit = req.query.limit || 12;
      const offset = (page - 1) * limit;

      // Build SQL query with filters
      let sqlQuery = 'SELECT * FROM products WHERE is_active = true';
      const params = [];
      let paramIndex = 1;

      // Filter by category
      if (req.query.category) {
        sqlQuery += ` AND category = $${paramIndex}`;
        params.push(req.query.category);
        paramIndex++;
      }

      // Filter by search
      if (req.query.search) {
        sqlQuery += ` AND (name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
        params.push(`%${req.query.search}%`);
        paramIndex++;
      }

      // Filter by price range
      if (req.query.minPrice) {
        sqlQuery += ` AND price >= $${paramIndex}`;
        params.push(req.query.minPrice);
        paramIndex++;
      }
      if (req.query.maxPrice) {
        sqlQuery += ` AND price <= $${paramIndex}`;
        params.push(req.query.maxPrice);
        paramIndex++;
      }

      // Filter by rating
      if (req.query.rating) {
        sqlQuery += ` AND rating >= $${paramIndex}`;
        params.push(req.query.rating);
        paramIndex++;
      }

      // Sort products
      if (req.query.sortBy === 'price-asc') {
        sqlQuery += ' ORDER BY price ASC';
      } else if (req.query.sortBy === 'price-desc') {
        sqlQuery += ' ORDER BY price DESC';
      } else if (req.query.sortBy === 'rating') {
        sqlQuery += ' ORDER BY rating DESC';
      } else if (req.query.sortBy === 'popular') {
        sqlQuery += ' ORDER BY review_count DESC';
      } else {
        sqlQuery += ' ORDER BY created_at DESC';
      }

      // Get total count - use a simpler query without ORDER BY
      const baseQuery = 'SELECT * FROM products WHERE is_active = true';
      let countSqlQuery = baseQuery;
      const countParams = [];
      let countParamIndex = 1;

      if (req.query.category) {
        countSqlQuery += ` AND category = $${countParamIndex}`;
        countParams.push(req.query.category);
        countParamIndex++;
      }
      if (req.query.search) {
        countSqlQuery += ` AND (name ILIKE $${countParamIndex} OR description ILIKE $${countParamIndex})`;
        countParams.push(`%${req.query.search}%`);
        countParamIndex++;
      }
      if (req.query.minPrice) {
        countSqlQuery += ` AND price >= $${countParamIndex}`;
        countParams.push(req.query.minPrice);
        countParamIndex++;
      }
      if (req.query.maxPrice) {
        countSqlQuery += ` AND price <= $${countParamIndex}`;
        countParams.push(req.query.maxPrice);
        countParamIndex++;
      }
      if (req.query.rating) {
        countSqlQuery += ` AND rating >= $${countParamIndex}`;
        countParams.push(req.query.rating);
        countParamIndex++;
      }

      countSqlQuery = countSqlQuery.replace('SELECT *', 'SELECT COUNT(*) as total');
      const countResult = await dbQuery(countSqlQuery, countParams);
      const total = parseInt(countResult.rows[0].total);

      // Get paginated products
      sqlQuery += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      const result = await dbQuery(sqlQuery, params);
      const products = result.rows;

      res.status(200).json({
        success: true,
        products,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).json({ success: false, message: 'Ürünler alınırken hata oluştu' });
    }
  }
);

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', (req, res) => {
  try {
    const products = memoryStore.getAllProducts().slice(0, 8);
    res.status(200).json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Öne çıkan ürünler alınırken hata oluştu' });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    
    // Try PostgreSQL first
    const result = await dbQuery('SELECT * FROM products WHERE id = $1', [productId]);
    
    if (result && result.rows && result.rows.length > 0) {
      return res.status(200).json({ success: true, product: result.rows[0] });
    }
    
    // Fallback to memoryStore
    const product = memoryStore.findProduct(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    console.error('Error fetching product:', error);
    // Fallback to memoryStore on error
    const product = memoryStore.findProduct(parseInt(req.params.id));
    if (product) {
      return res.status(200).json({ success: true, product });
    }
    res.status(500).json({ success: false, message: 'Ürün alınırken hata oluştu' });
  }
});

// @route   POST /api/products
// @desc    Create new product (admin)
// @access  Private/Admin
router.post(
  '/',
  verifyAuth,
  checkAdmin,
  [
    body('name', 'Ürün adı gereklidir').trim().isLength({ min: 3, max: 100 }),
    body('price', 'Fiyat gereklidir').isFloat({ min: 0 }),
    body('description', 'Açıklama gereklidir').trim().isLength({ min: 10 }),
    body('category', 'Kategori gereklidir').isIn(['erkek', 'kadin', 'cocuk', 'aksesuar', 'spor', 'diger']),
    body('stock', 'Stok gereklidir').isInt({ min: 0 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { name, price, description, category, stock, sku, originalPrice } = req.body;

      // Insert into PostgreSQL
      const result = await dbQuery(
        `INSERT INTO products (name, price, description, category, stock, sku, original_price, rating)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, name, price, description, category, stock, sku`,
        [name, price, description, category, stock, sku || null, originalPrice || null, 0]
      );

      const product = result.rows[0];

      res.status(201).json({
        success: true,
        message: 'Ürün başarıyla oluşturuldu',
        product
      });
    } catch (error) {
      console.error('Error creating product:', error);
      res.status(500).json({ success: false, message: 'Ürün oluşturulurken hata oluştu', error: error.message });
    }
  }
);

// @route   PUT /api/products/:id
// @desc    Update product (admin)
// @access  Private/Admin
router.put(
  '/:id',
  verifyAuth,
  checkAdmin,
  [
    body('name', 'Ürün adı gereklidir').optional().trim().isLength({ min: 3, max: 100 }),
    body('price', 'Fiyat gereklidir').optional().isFloat({ min: 0 }),
    body('stock', 'Stok gereklidir').optional().isInt({ min: 0 })
  ],
  (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const product = memoryStore.updateProduct(parseInt(req.params.id), req.body);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
      }

      res.status(200).json({
        success: true,
        message: 'Ürün başarıyla güncellendi',
        product
      });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Ürün güncellenirken hata oluştu' });
    }
  }
);

// @route   DELETE /api/products/:id
// @desc    Delete product (admin)
// @access  Private/Admin
router.delete('/:id', verifyAuth, checkAdmin, (req, res) => {
  try {
    const deleted = memoryStore.deleteProduct(parseInt(req.params.id));
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
    }

    res.status(200).json({ success: true, message: 'Ürün başarıyla silindi' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ürün silinirken hata oluştu' });
  }
});

// @route   GET /api/products/category/:category
// @desc    Get products by category
// @access  Public
router.get('/category/:category', (req, res) => {
  try {
    const limit = req.query.limit || 12;
    const page = req.query.page || 1;
    const skip = (page - 1) * limit;

    const products = memoryStore.getAllProducts({ category: req.params.category });
    const total = products.length;
    const paginatedProducts = products.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      products: paginatedProducts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Kategori ürünleri alınırken hata oluştu' });
  }
});

export default router;
