import express from 'express';
import memoryStore from '../utils/memoryStore.js';

const router = express.Router();

router.post('/', (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'Tüm alanlar gereklidir' });
    }

    const contact = memoryStore.createContact({ name, email, subject, message });
    
    res.status(201).json({
      success: true,
      message: 'Mesajınız gönderildi',
      contact
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Mesaj gönderme hatası' });
  }
});

export default router;
