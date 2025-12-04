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

// Get all banners
router.get('/banners', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT * FROM banners ORDER BY display_order ASC, created_at DESC`
    );
    
    res.json({ success: true, banners: result.rows });
  } catch (error) {
    console.error('Error fetching banners:', error);
    res.status(500).json({ success: false, message: 'Başlıklar yüklenemedi' });
  }
});

// Create banner
router.post('/banners', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { title, image_url, link, position, display_order } = req.body;
    
    if (!image_url) {
      return res.status(400).json({ success: false, message: 'Resim URL gereklidir' });
    }
    
    const result = await dbQuery(
      `INSERT INTO banners (title, image_url, link, position, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING *`,
      [title, image_url, link, position || 'home', display_order || 0]
    );
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, 'CREATE_BANNER', 'banners', result.rows[0].id]
    );
    
    res.status(201).json({ success: true, banner: result.rows[0], message: 'Banner oluşturuldu' });
  } catch (error) {
    console.error('Error creating banner:', error);
    res.status(500).json({ success: false, message: 'Banner oluşturulamadı' });
  }
});

// Update banner
router.put('/banners/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, image_url, link, position, display_order, is_active } = req.body;
    
    const result = await dbQuery(
      `UPDATE banners 
       SET title = COALESCE($1, title),
           image_url = COALESCE($2, image_url),
           link = COALESCE($3, link),
           position = COALESCE($4, position),
           display_order = COALESCE($5, display_order),
           is_active = COALESCE($6, is_active)
       WHERE id = $7
       RETURNING *`,
      [title, image_url, link, position, display_order, is_active, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Banner bulunamadı' });
    }
    
    res.json({ success: true, banner: result.rows[0], message: 'Banner güncellendi' });
  } catch (error) {
    console.error('Error updating banner:', error);
    res.status(500).json({ success: false, message: 'Banner güncellenemedi' });
  }
});

// Delete banner
router.delete('/banners/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await dbQuery('DELETE FROM banners WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Banner bulunamadı' });
    }
    
    res.json({ success: true, message: 'Banner silindi' });
  } catch (error) {
    console.error('Error deleting banner:', error);
    res.status(500).json({ success: false, message: 'Banner silinemedi' });
  }
});

// Get all announcements
router.get('/announcements', async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT * FROM announcements 
       WHERE is_active = true AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY created_at DESC`
    );
    
    res.json({ success: true, announcements: result.rows });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ success: false, message: 'Duyurular yüklenemedi' });
  }
});

// Create announcement (admin only)
router.post('/announcements', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { title, content, type, expires_at } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Başlık ve içerik gereklidir' });
    }
    
    const result = await dbQuery(
      `INSERT INTO announcements (title, content, type, is_active, expires_at)
       VALUES ($1, $2, $3, true, $4)
       RETURNING *`,
      [title, content, type || 'info', expires_at]
    );
    
    // Log to audit
    await dbQuery(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, 'CREATE_ANNOUNCEMENT', 'announcements', result.rows[0].id]
    );
    
    res.status(201).json({ success: true, announcement: result.rows[0], message: 'Duyuru oluşturuldu' });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({ success: false, message: 'Duyuru oluşturulamadı' });
  }
});

// Update announcement (admin only)
router.put('/announcements/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, type, is_active, expires_at } = req.body;
    
    const result = await dbQuery(
      `UPDATE announcements 
       SET title = COALESCE($1, title),
           content = COALESCE($2, content),
           type = COALESCE($3, type),
           is_active = COALESCE($4, is_active),
           expires_at = COALESCE($5, expires_at)
       WHERE id = $6
       RETURNING *`,
      [title, content, type, is_active, expires_at, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Duyuru bulunamadı' });
    }
    
    res.json({ success: true, announcement: result.rows[0], message: 'Duyuru güncellendi' });
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({ success: false, message: 'Duyuru güncellenemedi' });
  }
});

// Delete announcement (admin only)
router.delete('/announcements/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await dbQuery('DELETE FROM announcements WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Duyuru bulunamadı' });
    }
    
    res.json({ success: true, message: 'Duyuru silindi' });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({ success: false, message: 'Duyuru silinemedi' });
  }
});

export default router;
