import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { verifyAuth } from './auth.js';
import memoryStore from '../utils/memoryStore.js';
import { query as dbQuery } from '../utils/db.js';

// Configure Multer for image uploads
const uploadDir = './uploads/products';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Sadece resim dosyaları yüklenebilir'));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const router = express.Router();

router.get('/dashboard', verifyAuth, async (req, res) => {
  try {
    // Check if user is admin from database
    const userResult = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    
    if (!userResult.rows || userResult.rows.length === 0 || !userResult.rows[0].is_admin) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }

    res.json({
      success: true,
      dashboard: {
        totalUsers: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Dashboard yüklenemedi' });
  }
});

// Add Product
router.post('/products', verifyAuth, async (req, res) => {
  try {
    const { name, category, description, price, original_price, stock, rating } = req.body;

    // Check if user is admin from database
    const userResult = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    
    if (!userResult.rows || userResult.rows.length === 0 || !userResult.rows[0].is_admin) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }

    if (!name || !price) {
      return res.status(400).json({ success: false, message: 'Ürün adı ve fiyat zorunlu' });
    }

    // Generate SKU if not provided
    const generatedSku = `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Insert into PostgreSQL
    const result = await dbQuery(
      `INSERT INTO products (name, category, sku, description, price, original_price, stock, rating)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, price, description, category, stock, rating`,
      [name, category, generatedSku, description, price, original_price || price, stock || 0, rating || 0]
    );
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'CREATE_PRODUCT', 'products', result.rows[0].id, JSON.stringify({ name, price })]
    );
    
    return res.json({ success: true, product: result.rows[0], message: 'Ürün başarıyla eklendi' });
  } catch (error) {
    console.error('Error adding product:', error);
    res.status(500).json({ success: false, message: 'Ürün eklenemedi: ' + error.message });
  }
});

// Update Product (Admin Only)
router.put('/products/:id', verifyAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, description, price, original_price, stock, rating } = req.body;

    // Check if user is admin from database
    const userResult = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    
    if (!userResult.rows || userResult.rows.length === 0 || !userResult.rows[0].is_admin) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }

    if (!id) {
      return res.status(400).json({ success: false, message: 'Ürün ID\'si gerekli' });
    }

    // Check if product exists
    const productCheck = await dbQuery('SELECT id FROM products WHERE id = $1', [id]);
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
    }

    // Update product
    const result = await dbQuery(
      `UPDATE products 
       SET name = COALESCE($1, name),
           category = COALESCE($2, category),
           description = COALESCE($3, description),
           price = COALESCE($4, price),
           original_price = COALESCE($5, original_price),
           stock = COALESCE($6, stock),
           rating = COALESCE($7, rating),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING id, name, price, description, category, stock, rating, updated_at`,
      [name, category, description, price, original_price, stock, rating, id]
    );

    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'UPDATE_PRODUCT', 'products', id, JSON.stringify({ name, price, stock })]
    );

    return res.json({ success: true, product: result.rows[0], message: 'Ürün başarıyla güncellendi' });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ success: false, message: 'Ürün güncellenemedi: ' + error.message });
  }
});

// Delete Product (Admin Only)
router.delete('/products/:id', verifyAuth, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin from database
    const userResult = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    
    if (!userResult.rows || userResult.rows.length === 0 || !userResult.rows[0].is_admin) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }

    if (!id) {
      return res.status(400).json({ success: false, message: 'Ürün ID\'si gerekli' });
    }

    // Check if product exists
    const productCheck = await dbQuery('SELECT id, name FROM products WHERE id = $1', [id]);
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
    }

    const productName = productCheck.rows[0].name;

    // Check if product has order items (cannot delete if sold)
    const orderItems = await dbQuery('SELECT COUNT(*) as count FROM order_items WHERE product_id = $1', [id]);
    if (orderItems.rows[0].count > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Satılan ürünler silinemez. Stok sıfırla veya devre dışı bırak.' 
      });
    }

    // Delete product
    await dbQuery('DELETE FROM products WHERE id = $1', [id]);

    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'DELETE_PRODUCT', 'products', id, JSON.stringify({ name: productName })]
    );

    return res.json({ success: true, message: 'Ürün başarıyla silindi' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: 'Ürün silinemedi: ' + error.message });
  }
});

// Upload Product Image
router.post('/products/:id/image', verifyAuth, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin
    const userResult = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    if (!userResult.rows || !userResult.rows[0].is_admin) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Resim dosyası gerekli' });
    }

    // Check if product exists
    const productCheck = await dbQuery('SELECT id FROM products WHERE id = $1', [id]);
    if (productCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
    }

    // Save image path to database
    const imagePath = `/uploads/products/${req.file.filename}`;
    await dbQuery(
      'UPDATE products SET image = $1 WHERE id = $2',
      [imagePath, id]
    );

    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'UPDATE_PRODUCT_IMAGE', 'products', id, JSON.stringify({ file: req.file.filename })]
    );

    return res.json({ 
      success: true, 
      image: imagePath,
      message: 'Resim başarıyla yüklendi' 
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    res.status(500).json({ success: false, message: 'Resim yüklenemedi: ' + error.message });
  }
});

// Upload Banner Image
router.post('/banners/:id/image', verifyAuth, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin
    const userResult = await dbQuery('SELECT is_admin FROM users WHERE id = $1', [req.user.id]);
    if (!userResult.rows || !userResult.rows[0].is_admin) {
      return res.status(403).json({ success: false, message: 'Yetkiniz yok' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Resim dosyası gerekli' });
    }

    // For new banners without ID, generate path and return
    if (id === 'new') {
      const imagePath = `/uploads/products/${req.file.filename}`;
      return res.json({ 
        success: true, 
        image: imagePath,
        message: 'Resim başarıyla yüklendi' 
      });
    }

    // Check if banner exists
    const bannerCheck = await dbQuery('SELECT id FROM banners WHERE id = $1', [id]);
    if (bannerCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Banner bulunamadı' });
    }

    // Save image path to database
    const imagePath = `/uploads/products/${req.file.filename}`;
    await dbQuery(
      'UPDATE banners SET image_url = $1 WHERE id = $2',
      [imagePath, id]
    );

    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'UPDATE_BANNER_IMAGE', 'banners', id, JSON.stringify({ file: req.file.filename })]
    );

    return res.json({ 
      success: true, 
      image: imagePath,
      message: 'Banner resmi başarıyla yüklendi' 
    });
  } catch (error) {
    console.error('Error uploading banner image:', error);
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    res.status(500).json({ success: false, message: 'Banner resmi yüklenemedi: ' + error.message });
  }
});

export default router;
