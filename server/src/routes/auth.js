const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const isTestEnv = process.env.NODE_ENV === 'test';

// Rate limiting for login, registration, and verification
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isTestEnv ? 200 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.'
  }
});

// Stricter rate limiting for password reset & resend endpoints
const sensitiveAuthLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: isTestEnv ? 200 : 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many verification or password reset requests. Please try again later.'
  }
});

router.get('/csrf-token', authController.getCsrfToken);
router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/admin-login', authLimiter, authController.adminLogin);
router.post('/logout', authController.logout);
router.get('/me', protect, authController.getMe);
router.post('/refresh', authController.refreshToken);
router.post('/verify-email', authLimiter, authController.verifyEmail);
router.post('/resend-verification', sensitiveAuthLimiter, authController.resendVerification);
router.post('/forgot-password', sensitiveAuthLimiter, authController.forgotPassword);
router.post('/reset-password', sensitiveAuthLimiter, authController.resetPassword);

module.exports = router;
