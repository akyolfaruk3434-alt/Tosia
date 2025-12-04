import { query } from './db.js';
import bcrypt from 'bcryptjs';

export const initializeSchema = async () => {
  try {
    console.log('📋 Veritabanı şeması başlatılıyor...');

    // Users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(100),
        phone VARCHAR(20),
        is_verified BOOLEAN DEFAULT false,
        is_admin BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP
      )
    `);
    console.log('✅ Users table oluşturuldu');

    // Products table
    await query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        original_price DECIMAL(10, 2),
        category VARCHAR(50),
        sku VARCHAR(50) UNIQUE,
        stock INTEGER DEFAULT 0,
        image_url VARCHAR(500),
        rating DECIMAL(3, 2) DEFAULT 0,
        review_count INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Products table oluşturuldu');

    // Cart table
    await query(`
      CREATE TABLE IF NOT EXISTS cart (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, product_id)
      )
    `);
    console.log('✅ Cart table oluşturuldu');

    // Orders table
    await query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        total_amount DECIMAL(10, 2) NOT NULL,
        tax_amount DECIMAL(10, 2),
        shipping_cost DECIMAL(10, 2) DEFAULT 0,
        status VARCHAR(50) DEFAULT 'pending',
        payment_status VARCHAR(50) DEFAULT 'pending',
        shipping_address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Orders table oluşturuldu');

    // Order items table
    await query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity INTEGER NOT NULL,
        unit_price DECIMAL(10, 2) NOT NULL,
        total_price DECIMAL(10, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Order items table oluşturuldu');

    // Messages/Contact table
    await query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(200),
        message TEXT NOT NULL,
        status VARCHAR(50) DEFAULT 'new',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Messages table oluşturuldu');

    // Email verification table
    await query(`
      CREATE TABLE IF NOT EXISTS email_verification (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token VARCHAR(500) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Email verification table oluşturuldu');

    // Reviews table
    await query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rating INTEGER,
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Reviews table oluşturuldu');

    // Categories table
    await query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        slug VARCHAR(100) UNIQUE,
        description TEXT,
        image_url VARCHAR(500),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Categories table oluşturuldu');

    // Banners table
    await query(`
      CREATE TABLE IF NOT EXISTS banners (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200),
        image_url VARCHAR(500) NOT NULL,
        link VARCHAR(500),
        position VARCHAR(50),
        is_active BOOLEAN DEFAULT true,
        display_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Banners table oluşturuldu');

    // Audit Logs table
    await query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        action VARCHAR(100) NOT NULL,
        entity_type VARCHAR(50),
        entity_id INTEGER,
        details TEXT,
        ip_address VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Audit Logs table oluşturuldu');

    // Settings table
    await query(`
      CREATE TABLE IF NOT EXISTS settings (
        id SERIAL PRIMARY KEY,
        key VARCHAR(100) UNIQUE NOT NULL,
        value TEXT,
        type VARCHAR(50),
        description TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Settings table oluşturuldu');

    // Email Templates table
    await query(`
      CREATE TABLE IF NOT EXISTS email_templates (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        subject VARCHAR(200),
        body TEXT NOT NULL,
        variables TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Email Templates table oluşturuldu');

    // Announcements table
    await query(`
      CREATE TABLE IF NOT EXISTS announcements (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        content TEXT NOT NULL,
        type VARCHAR(50),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP
      )
    `);
    console.log('✅ Announcements table oluşturuldu');

    // Add columns to existing tables if they don't exist
    await addProductColumns();
    await addOrderColumns();
    await addUserColumns();

    // Insert sample products
    await insertSampleProducts();

    // Insert admin user
    await insertAdminUser();

    // Insert default settings
    await insertDefaultSettings();

    console.log('✅ Veritabanı şeması başarıyla oluşturuldu!');
    return true;
  } catch (error) {
    console.error('❌ Veritabanı şeması oluşturulurken hata:', error.message);
    return false;
  }
};

const insertSampleProducts = async () => {
  try {
    // Check if products already exist
    const result = await query('SELECT COUNT(*) as count FROM products');
    if (parseInt(result.rows[0].count) > 0) {
      console.log('⏭️  Örnek ürünler zaten mevcut, atlanıyor');
      return;
    }

    const products = [
      {
        name: 'Erkek Tişört',
        description: 'Premium kalitesi erkek tişört, rahat ve dayanıklı kumaş',
        price: 49.99,
        original_price: 79.99,
        category: 'erkek',
        sku: 'TSHIRT-M-001',
        stock: 50,
        rating: 4.5
      },
      {
        name: 'Kadın Elbise',
        description: 'Şık ve zarif kadın elbisesi, her ortam için uygun',
        price: 89.99,
        original_price: 149.99,
        category: 'kadin',
        sku: 'DRESS-W-001',
        stock: 30,
        rating: 4.8
      },
      {
        name: 'Çocuk Ayakkabısı',
        description: 'Rahat ve güvenli çocuk ayakkabısı',
        price: 39.99,
        original_price: 59.99,
        category: 'cocuk',
        sku: 'SHOES-C-001',
        stock: 40,
        rating: 4.3
      },
      {
        name: 'Güneş Gözlüğü',
        description: 'UV koruma sağlayan moda güneş gözlüğü',
        price: 59.99,
        original_price: 99.99,
        category: 'aksesuar',
        sku: 'SUNGLASSES-001',
        stock: 25,
        rating: 4.6
      },
      {
        name: 'Spor Ayakkabı',
        description: 'Yüksek kaliteli spor ayakkabısı',
        price: 79.99,
        original_price: 129.99,
        category: 'spor',
        sku: 'SNEAKER-001',
        stock: 35,
        rating: 4.7
      }
    ];

    for (const product of products) {
      await query(
        `INSERT INTO products (name, description, price, original_price, category, sku, stock, rating) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [product.name, product.description, product.price, product.original_price, product.category, product.sku, product.stock, product.rating]
      );
    }

    console.log(`✅ ${products.length} örnek ürün eklendi`);
  } catch (error) {
    console.error('❌ Örnek ürünler eklenirken hata:', error.message);
  }
};

const insertAdminUser = async () => {
  try {
    // Check if admin user already exists
    const result = await query('SELECT id FROM users WHERE email = $1', ['admin@nanprotex.com']);
    if (result.rows.length > 0) {
      console.log('⏭️  Admin kullanıcı zaten mevcut, şifresi güncelleniyor...');
      
      // Update admin password if exists
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      await query(
        'UPDATE users SET password_hash = $1 WHERE email = $2',
        [hashedPassword, 'admin@nanprotex.com']
      );
      
      console.log('✅ Admin şifresi güncellendi (Email: admin@nanprotex.com, Şifre: admin123)');
      return;
    }

    // Hash admin password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    // Insert admin user
    await query(
      `INSERT INTO users (email, password_hash, name, is_admin, is_verified) 
       VALUES ($1, $2, $3, $4, $5)`,
      ['admin@nanprotex.com', hashedPassword, 'Admin', true, true]
    );

    console.log('✅ Admin kullanıcı oluşturuldu (Email: admin@nanprotex.com, Şifre: admin123)');
  } catch (error) {
    console.error('❌ Admin kullanıcı eklenirken hata:', error.message);
  }
};

const addProductColumns = async () => {
  try {
    const columns = [
      { name: 'published_at', type: 'TIMESTAMP' },
      { name: 'seo_title', type: 'VARCHAR(100)' },
      { name: 'seo_description', type: 'TEXT' },
      { name: 'seo_keywords', type: 'VARCHAR(500)' },
      { name: 'image', type: 'VARCHAR(500)' }
    ];

    for (const col of columns) {
      try {
        await query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS ${col.name} ${col.type}`);
        console.log(`✅ Ürünler tablosuna ${col.name} sütunu eklendi`);
      } catch (e) {
        if (e.message && !e.message.includes('already exists')) {
          console.warn(`⚠️  Ürünler - ${col.name}: ${e.message}`);
        }
      }
    }
  } catch (error) {
    console.error('❌ Ürünler tablosuna sütun eklenirken hata:', error.message);
  }
};

const addOrderColumns = async () => {
  try {
    const columns = [
      { name: 'customer_name', type: 'VARCHAR(100)' },
      { name: 'customer_email', type: 'VARCHAR(255)' },
      { name: 'customer_phone', type: 'VARCHAR(20)' },
      { name: 'tracking_number', type: 'VARCHAR(100)' },
      { name: 'notes', type: 'TEXT' }
    ];

    for (const col of columns) {
      try {
        await query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS ${col.name} ${col.type}`);
        console.log(`✅ Siparişler tablosuna ${col.name} sütunu eklendi`);
      } catch (e) {
        if (e.message && !e.message.includes('already exists')) {
          console.warn(`⚠️  Siparişler - ${col.name}: ${e.message}`);
        }
      }
    }
  } catch (error) {
    console.error('❌ Siparişler tablosuna sütun eklenirken hata:', error.message);
  }
};

const addUserColumns = async () => {
  try {
    const columns = [
      { name: 'address', type: 'TEXT' },
      { name: 'city', type: 'VARCHAR(50)' },
      { name: 'country', type: 'VARCHAR(50)' },
      { name: 'postal_code', type: 'VARCHAR(20)' },
      { name: 'avatar_url', type: 'VARCHAR(500)' }
    ];

    for (const col of columns) {
      try {
        await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS ${col.name} ${col.type}`);
        console.log(`✅ Kullanıcılar tablosuna ${col.name} sütunu eklendi`);
      } catch (e) {
        if (e.message && !e.message.includes('already exists')) {
          console.warn(`⚠️  Kullanıcılar - ${col.name}: ${e.message}`);
        }
      }
    }
  } catch (error) {
    console.error('❌ Kullanıcılar tablosuna sütun eklenirken hata:', error.message);
  }
};

const insertDefaultSettings = async () => {
  try {
    const settings = [
      { key: 'tax_rate', value: '0.18', type: 'decimal', description: 'KDV oranı' },
      { key: 'shipping_cost', value: '50', type: 'decimal', description: 'Kargo ücreti' },
      { key: 'free_shipping_limit', value: '500', type: 'decimal', description: 'Ücretsiz kargo sınırı' },
      { key: 'site_name', value: 'NANPROTEX', type: 'string', description: 'Site adı' },
      { key: 'site_url', value: 'http://localhost:3000', type: 'string', description: 'Site URL' },
      { key: 'contact_email', value: 'info@nanprotex.com', type: 'string', description: 'İletişim e-mail' }
    ];

    for (const setting of settings) {
      try {
        const existing = await query('SELECT id FROM settings WHERE key = $1', [setting.key]);
        if (existing.rows.length === 0) {
          await query(
            `INSERT INTO settings (key, value, type, description) VALUES ($1, $2, $3, $4)`,
            [setting.key, setting.value, setting.type, setting.description]
          );
        }
      } catch (e) {
        // Hata yok saymıyoruz
      }
    }
    console.log('✅ Sistem ayarları oluşturuldu');
  } catch (error) {
    console.error('❌ Sistem ayarları eklenirken hata:', error.message);
  }
};

export default { initializeSchema };
