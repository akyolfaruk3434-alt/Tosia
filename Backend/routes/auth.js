import express from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/emailService.js';
import { query } from '../utils/db.js';
import memoryStore from '../utils/memoryStore.js';

const router = express.Router();

// ============================================
// HELPER FUNCTIONS
// ============================================

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'secret_key',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Generate Refresh Token
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    (process.env.JWT_SECRET || 'secret_key') + '_refresh',
    { expiresIn: '30d' }
  );
};

// Verify token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
  } catch (error) {
    return null;
  }
};

// Middleware to verify token
export const verifyAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Token bulunamadı' });
  }
  
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ message: 'Geçersiz veya süresi dolmuş token' });
  }
  
  req.user = decoded;
  next();
};

// ============================================
// ROUTES
// ============================================

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  '/register',
  [
    body('name', 'Ad zorunludur').trim().isLength({ min: 3, max: 50 }),
    body('email', 'Geçerli bir e-posta giriniz').isEmail().normalizeEmail(),
    body('password', 'Şifre en az 6 karakter olmalıdır').isLength({ min: 6 }),
    body('phone', 'Geçerli bir telefon numarası giriniz').optional().matches(/^[0-9\s\-\+\(\)]{10,}$/),
    body('acceptTerms', 'Şartları kabul etmelisiniz').equals('true')
  ],
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          message: errors.array()[0]?.msg || 'Doğrulama hatası',
          errors: errors.array() 
        });
      }

      const { name, email, password, phone, acceptTerms } = req.body;

      // Check if user exists in PostgreSQL
      const existingUserResult = await query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );
      if (existingUserResult.rows.length > 0) {
        return res.status(400).json({ message: 'Bu e-posta zaten kayıtlı' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Generate verification token
      const verificationToken = jwt.sign(
        { email },
        process.env.JWT_SECRET || 'secret_key',
        { expiresIn: '24h' }
      );

      // Create new user in PostgreSQL
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 1);

      const userResult = await query(
        'INSERT INTO users (email, password_hash, name, phone, is_verified) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, name',
        [email, hashedPassword, name, phone || null, false]
      );

      const user = userResult.rows[0];
      if (!user) {
        return res.status(500).json({ message: 'Kullanıcı oluşturulurken hata oluştu' });
      }

      // Save email verification token in PostgreSQL
      const expiresAtToken = new Date();
      expiresAtToken.setDate(expiresAtToken.getDate() + 1);
      
      await query(
        'INSERT INTO email_verification (user_id, token, expires_at) VALUES ($1, $2, $3)',
        [user.id, verificationToken, expiresAtToken]
      );

      // Generate JWT token
      const token = generateToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      // Log verification link (since email service might not be fully configured)
      console.log(`✅ Verification link: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`);

      res.status(201).json({
        message: 'Kayıt başarılı. Lütfen e-postanızı doğrulayınız.',
        token,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          isVerified: user.is_verified,
          isAdmin: false
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Kayıt sırasında hata oluştu', error: error.message });
    }
  }
);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post(
  '/login',
  [
    body('email', 'Geçerli bir e-posta giriniz').isEmail().normalizeEmail(),
    body('password', 'Şifre gereklidir').exists()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          message: errors.array()[0]?.msg || 'Doğrulama hatası',
          errors: errors.array() 
        });
      }

      const { email, password } = req.body;

      // Check if user exists in PostgreSQL
      const userResult = await query(
        'SELECT id, email, password_hash, name, phone, is_verified, is_admin FROM users WHERE email = $1',
        [email]
      );
      
      if (userResult.rows.length === 0) {
        return res.status(401).json({ message: 'E-posta veya şifre hatalı' });
      }

      const user = userResult.rows[0];

      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json({ message: 'E-posta veya şifre hatalı' });
      }

      // Check if user is verified
      if (!user.is_verified && process.env.REQUIRE_EMAIL_VERIFICATION === 'true') {
        return res.status(403).json({ message: 'Lütfen e-postanızı doğrulayınız' });
      }

      // Update last login in PostgreSQL
      await query(
        'UPDATE users SET last_login = NOW() WHERE id = $1',
        [user.id]
      );

      // Generate tokens
      const token = generateToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      res.status(200).json({
        message: 'Giriş başarılı',
        token,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          isVerified: user.is_verified,
          isAdmin: user.is_admin
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Giriş sırasında hata oluştu', error: error.message });
    }
  }
);

// @route   POST /api/auth/logout
// @desc    Logout user (client-side mainly)
// @access  Private
router.post('/logout', verifyAuth, async (req, res) => {
  try {
    res.status(200).json({ message: 'Çıkış başarılı' });
  } catch (error) {
    res.status(500).json({ message: 'Çıkış sırasında hata oluştu' });
  }
});

// @route   POST /api/auth/refresh-token
// @desc    Refresh JWT token
// @access  Public
router.post('/refresh-token', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token gereklidir' });
    }

    // Verify refresh token
    try {
      const decoded = jwt.verify(refreshToken, (process.env.JWT_SECRET || 'secret_key') + '_refresh');
      
      const user = memoryStore.findUser({ _id: decoded.id });
      if (!user) {
        return res.status(401).json({ message: 'Kullanıcı bulunamadı' });
      }

      // Generate new token
      const newToken = generateToken(user._id);
      const newRefreshToken = generateRefreshToken(user._id);

      res.status(200).json({
        message: 'Token yenilendi',
        token: newToken,
        refreshToken: newRefreshToken
      });
    } catch (error) {
      return res.status(401).json({ message: 'Geçersiz refresh token' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Token yenileme sırasında hata oluştu' });
  }
});

// @route   POST /api/auth/verify-email
// @desc    Verify email address
// @access  Public
router.post('/verify-email', async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: 'Doğrulama tokeni gereklidir' });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
    } catch (error) {
      return res.status(401).json({ message: 'Geçersiz veya süresi dolmuş doğrulama tokeni' });
    }

    const user = memoryStore.findUser({ email: decoded.email });
    if (!user || user.verificationToken !== token || !user.verificationTokenExpire || new Date() > user.verificationTokenExpire) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    // Mark as verified
    memoryStore.updateUser(user._id, {
      isVerified: true,
      verificationToken: undefined,
      verificationTokenExpire: undefined
    });

    res.status(200).json({
      message: 'E-postanız başarıyla doğrulandı! Giriş yapabilirsiniz.'
    });
  } catch (error) {
    res.status(500).json({ message: 'E-posta doğrulama sırasında hata oluştu' });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post(
  '/forgot-password',
  [body('email', 'Geçerli bir e-posta giriniz').isEmail().normalizeEmail()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email } = req.body;

      const user = memoryStore.findUser({ email });
      if (!user) {
        return res.status(200).json({ 
          message: 'Şifre sıfırlama bağlantısı e-postanıza gönderildi' 
        });
      }

      // Generate reset token
      const resetToken = jwt.sign(
        { email },
        process.env.JWT_SECRET || 'secret_key',
        { expiresIn: '1h' }
      );

      memoryStore.updateUser(user._id, {
        resetPasswordToken: resetToken,
        resetPasswordExpire: new Date(Date.now() + 60 * 60 * 1000)
      });

      // Log reset link
      console.log(`Password reset link: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`);

      res.status(200).json({ 
        message: 'Şifre sıfırlama bağlantısı e-postanıza gönderildi' 
      });
    } catch (error) {
      res.status(500).json({ message: 'Şifre sıfırlama sırasında hata oluştu' });
    }
  }
);

// @route   POST /api/auth/reset-password
// @desc    Reset password
// @access  Public
router.post(
  '/reset-password',
  [
    body('token', 'Token gereklidir').exists(),
    body('password', 'Yeni şifre en az 6 karakter olmalıdır').isLength({ min: 6 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { token, password } = req.body;

      // Verify token
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
      } catch (error) {
        return res.status(401).json({ message: 'Geçersiz veya süresi dolmuş token' });
      }

      const user = memoryStore.findUser({ email: decoded.email });
      if (!user || user.resetPasswordToken !== token || !user.resetPasswordExpire || new Date() > user.resetPasswordExpire) {
        return res.status(404).json({ message: 'Geçersiz şifre sıfırlama token' });
      }

      // Hash new password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Update password
      memoryStore.updateUser(user._id, {
        password: hashedPassword,
        resetPasswordToken: undefined,
        resetPasswordExpire: undefined
      });

      res.status(200).json({ 
        message: 'Şifreniz başarıyla sıfırlandı' 
      });
    } catch (error) {
      res.status(500).json({ message: 'Şifre sıfırlama sırasında hata oluştu' });
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', verifyAuth, async (req, res) => {
  try {
    const user = memoryStore.findUser({ _id: req.user.id });
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }
    res.status(200).json({ 
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isVerified: user.isVerified,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Kullanıcı bilgisi alınırken hata oluştu' });
  }
});

// @route   POST /api/auth/resend-verification-email
// @desc    Resend verification email
// @access  Public
router.post('/resend-verification-email', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'E-posta gereklidir' });
    }

    const user = memoryStore.findUser({ email });
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'E-posta zaten doğrulanmış' });
    }

    // Generate new verification token
    const verificationToken = jwt.sign(
      { email },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '24h' }
    );

    memoryStore.updateUser(user._id, {
      verificationToken,
      verificationTokenExpire: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    // Log verification link
    console.log(`✅ Verification link: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`);

    res.status(200).json({ 
      message: 'Doğrulama e-postası yeniden gönderildi' 
    });
  } catch (error) {
    res.status(500).json({ message: 'E-posta gönderimi sırasında hata oluştu' });
  }
});

export default router;
