const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET } = require('../utils/authUtils');

function parseCookie(req, name) {
  if (req.cookies && req.cookies[name]) return req.cookies[name];
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp('(^|;\\s*)' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[2]) : null;
}

// Constant-time string comparison helper
function safeEqual(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// CSRF protection middleware for cookie-authenticated state-changing requests
function verifyCsrf(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) return next();

  // Only enforce CSRF double-submit check when cookie-based auth is used
  // (Non-browser API clients using Authorization: Bearer without auth cookies are exempt)
  const hasAuthCookie = Boolean(
    parseCookie(req, 'unigigs_access_token') || parseCookie(req, 'unigigs_refresh_token')
  );
  if (!hasAuthCookie) return next();

  const csrfCookie = parseCookie(req, 'unigigs_csrf_token');
  const csrfHeader = req.headers['x-csrf-token'] || req.headers['x-xsrf-token'];

  if (!csrfCookie || !csrfHeader || !safeEqual(csrfCookie, csrfHeader)) {
    return res.status(403).json({
      success: false,
      code: 'CSRF_VALIDATION_FAILED',
      message: 'Security validation failed (invalid or missing CSRF token). Please refresh and try again.'
    });
  }

  next();
}

// Protect routes - verifies JWT access token from HttpOnly cookie or Authorization header
async function protect(req, res, next) {
  let token = parseCookie(req, 'unigigs_access_token');

  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    let user = null;
    if (db.isUsingPg()) {
      const result = await db.query(
        'SELECT id, full_name, email, role, avatar_url, is_verified, status, token_version FROM users WHERE id = $1 LIMIT 1',
        [decoded.id]
      );
      user = result.rows[0] || null;
    } else {
      const store = db.getStore();
      user = store.users.find(u => u.id === decoded.id) || null;
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this session no longer exists.'
      });
    }

    if ((decoded.tokenVersion || 1) !== (user.token_version || 1)) {
      return res.status(401).json({
        success: false,
        message: 'Your session has been invalidated. Please log in again.'
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by an administrator. Please contact support.'
      });
    }

    req.user = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url,
      is_verified: Boolean(user.is_verified),
      status: user.status
    };

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication session. Please log in again.'
    });
  }
}

// Role-based access control middleware
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this resource.'
      });
    }
    next();
  };
}

function requireVerified(req, res, next) {
  if (!req.user || !req.user.is_verified) {
    return res.status(403).json({
      success: false,
      code: 'EMAIL_NOT_VERIFIED',
      message: 'Email verification is required to perform this action.'
    });
  }
  next();
}

module.exports = {
  protect,
  authorize,
  requireVerified,
  verifyCsrf,
  JWT_SECRET,
  parseCookie
};
