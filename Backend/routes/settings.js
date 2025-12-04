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

// Get all settings
router.get('/', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT key, value, type, description FROM settings ORDER BY key ASC`
    );
    
    const settingsObj = {};
    result.rows.forEach(row => {
      settingsObj[row.key] = {
        value: row.value,
        type: row.type,
        description: row.description
      };
    });
    
    res.json({ success: true, settings: settingsObj });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ success: false, message: 'Ayarlar yüklenemedi' });
  }
});

// Get specific setting
router.get('/:key', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { key } = req.params;
    
    const result = await dbQuery(
      `SELECT * FROM settings WHERE key = $1`,
      [key]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Ayar bulunamadı' });
    }
    
    res.json({ success: true, setting: result.rows[0] });
  } catch (error) {
    console.error('Error fetching setting:', error);
    res.status(500).json({ success: false, message: 'Ayar yüklenemedi' });
  }
});

// Update setting
router.put('/:key', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { key } = req.params;
    const { value, type, description } = req.body;
    
    const result = await dbQuery(
      `UPDATE settings 
       SET value = $1, type = COALESCE($2, type), description = COALESCE($3, description),
           updated_at = CURRENT_TIMESTAMP
       WHERE key = $4
       RETURNING *`,
      [value, type, description, key]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Ayar bulunamadı' });
    }
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5)`,
      [req.user.id, 'UPDATE_SETTING', 'settings', result.rows[0].id, JSON.stringify({ key, value })]
    );
    
    res.json({ success: true, setting: result.rows[0], message: 'Ayar güncellendi' });
  } catch (error) {
    console.error('Error updating setting:', error);
    res.status(500).json({ success: false, message: 'Ayar güncellenemedi' });
  }
});

// Get audit logs
router.get('/logs/audit', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT a.*, u.name as user_name, u.email
       FROM audit_logs a
       LEFT JOIN users u ON a.user_id = u.id
       ORDER BY a.created_at DESC
       LIMIT 100`
    );
    
    res.json({ success: true, logs: result.rows });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ success: false, message: 'Audit günlükleri yüklenemedi' });
  }
});

// Get system health
router.get('/health/status', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    // Check database connection
    const dbTest = await dbQuery('SELECT NOW()');
    const dbHealth = dbTest.rows.length > 0 ? 'healthy' : 'unhealthy';
    
    // Get table counts
    const tableStats = await dbQuery(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM products) as products,
        (SELECT COUNT(*) FROM orders) as orders,
        (SELECT COUNT(*) FROM messages) as messages
    `);
    
    res.json({
      success: true,
      health: {
        database: dbHealth,
        api: 'healthy',
        timestamp: new Date().toISOString(),
        stats: tableStats.rows[0]
      }
    });
  } catch (error) {
    console.error('Error checking system health:', error);
    res.status(500).json({ 
      success: false, 
      health: {
        database: 'unhealthy',
        api: 'unhealthy',
        error: error.message
      }
    });
  }
});

// Create backup
router.post('/backup', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Log backup action
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, details)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, 'CREATE_BACKUP', 'system', JSON.stringify({ timestamp })]
    );
    
    res.json({ 
      success: true, 
      message: 'Yedekleme işlemi başlatıldı',
      backup_id: timestamp
    });
  } catch (error) {
    console.error('Error creating backup:', error);
    res.status(500).json({ success: false, message: 'Yedekleme yapılamadı' });
  }
});

// Get admin users
router.get('/users/admins', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT id, email, name, phone, created_at, is_verified
       FROM users
       WHERE is_admin = true
       ORDER BY created_at DESC`
    );
    
    res.json({ success: true, admins: result.rows });
  } catch (error) {
    console.error('Error fetching admin users:', error);
    res.status(500).json({ success: false, message: 'Admin kullanıcıları yüklenemedi' });
  }
});

// Make user admin
router.put('/users/:id/make-admin', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await dbQuery(
      `UPDATE users SET is_admin = true WHERE id = $1 AND id != $2 RETURNING id, email, name, is_admin`,
      [id, req.user.id] // Prevent self-demotion
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kullanıcı bulunamadı' });
    }
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, 'MAKE_ADMIN', 'users', id]
    );
    
    res.json({ success: true, user: result.rows[0], message: 'Kullanıcı admin yapıldı' });
  } catch (error) {
    console.error('Error making user admin:', error);
    res.status(500).json({ success: false, message: 'İşlem yapılamadı' });
  }
});

// Remove admin access
router.put('/users/:id/remove-admin', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await dbQuery(
      `UPDATE users SET is_admin = false WHERE id = $1 AND id != $2 RETURNING id, email, name, is_admin`,
      [id, req.user.id] // Prevent self-demotion
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kullanıcı bulunamadı' });
    }
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, 'REMOVE_ADMIN', 'users', id]
    );
    
    res.json({ success: true, user: result.rows[0], message: 'Admin erişimi kaldırıldı' });
  } catch (error) {
    console.error('Error removing admin access:', error);
    res.status(500).json({ success: false, message: 'İşlem yapılamadı' });
  }
});

export default router;
