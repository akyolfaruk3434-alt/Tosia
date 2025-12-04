import express from 'express';
import { verifyAuth } from './auth.js';
import memoryStore from '../utils/memoryStore.js';

const router = express.Router();

router.get('/profile', verifyAuth, (req, res) => {
  try {
    const user = memoryStore.findUser({ _id: req.user.id });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Kullanıcı bulunamadı' });
    }

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Profil alınırken hata oluştu' });
  }
});

router.put('/profile', verifyAuth, (req, res) => {
  try {
    const { name, phone } = req.body;
    const updatedUser = memoryStore.updateUser(req.user.id, { name, phone });

    res.json({
      success: true,
      message: 'Profil güncellendi',
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Profil güncellenirken hata oluştu' });
  }
});

export default router;
