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

// Get all messages
router.get('/', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT * FROM messages ORDER BY created_at DESC`
    );
    
    res.json({ success: true, messages: result.rows });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ success: false, message: 'Mesajlar yüklenemedi' });
  }
});

// Get unread messages
router.get('/unread', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT * FROM messages WHERE status = 'new' ORDER BY created_at DESC`
    );
    
    res.json({ success: true, count: result.rows.length, messages: result.rows });
  } catch (error) {
    console.error('Error fetching unread messages:', error);
    res.status(500).json({ success: false, message: 'Okunmamış mesajlar yüklenemedi' });
  }
});

// Get message details
router.get('/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await dbQuery(
      `SELECT * FROM messages WHERE id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Mesaj bulunamadı' });
    }
    
    // Mark as read
    await dbQuery(
      `UPDATE messages SET status = 'read' WHERE id = $1`,
      [id]
    );
    
    res.json({ success: true, message: result.rows[0] });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({ success: false, message: 'Mesaj yüklenemedi' });
  }
});

// Create message (public)
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Ad, e-mail ve mesaj gereklidir' });
    }
    
    const result = await dbQuery(
      `INSERT INTO messages (name, email, subject, message, status)
       VALUES ($1, $2, $3, $4, 'new')
       RETURNING *`,
      [name, email, subject || 'No Subject', message]
    );
    
    res.status(201).json({ success: true, message: 'Mesaj gönderildi', data: result.rows[0] });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ success: false, message: 'Mesaj gönderilemedi' });
  }
});

// Update message status (admin only)
router.put('/:id/status', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status gereklidir' });
    }
    
    const result = await dbQuery(
      `UPDATE messages SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Mesaj bulunamadı' });
    }
    
    res.json({ success: true, message: result.rows[0], message: 'Mesaj statüsü güncellendi' });
  } catch (error) {
    console.error('Error updating message status:', error);
    res.status(500).json({ success: false, message: 'Mesaj statüsü güncellenemedi' });
  }
});

// Delete message (admin only)
router.delete('/:id', verifyAuth, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await dbQuery('DELETE FROM messages WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Mesaj bulunamadı' });
    }
    
    res.json({ success: true, message: 'Mesaj silindi' });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ success: false, message: 'Mesaj silinemedi' });
  }
});

export default router;
