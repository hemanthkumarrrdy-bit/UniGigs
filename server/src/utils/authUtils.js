const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const JWT_SECRET = process.env.JWT_SECRET || 'unigigs_super_secret_jwt_key_2026';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'unigigs_super_secret_refresh_key_2026';
const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';

const REQUIRED_SMTP_ENV_VARS = [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'EMAIL_FROM',
  'CLIENT_URL'
];

// Optional in-memory transporter hook for automated test suites only
let testMailHook = null;
function setTestMailHook(hook) {
  testMailHook = hook;
}

// Cryptographic SHA-256 token hashing
function hashToken(rawToken) {
  if (!rawToken) return null;
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

// Cryptographically random opaque token string
function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

// Short-lived Access Token (15m default)
function generateAccessToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      tokenVersion: user.token_version || 1,
      jti: generateRandomToken(12)
    },
    JWT_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );
}

// Refresh Token (7d default or 30d with remember_me)
function generateRefreshToken(user, rememberMe = false) {
  return jwt.sign(
    {
      id: user.id,
      tokenVersion: user.token_version || 1,
      jti: generateRandomToken(16)
    },
    JWT_REFRESH_SECRET,
    { expiresIn: rememberMe ? '30d' : '7d' }
  );
}

function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET);
  } catch {
    return null;
  }
}

const isProduction = process.env.NODE_ENV === 'production';

function getAccessTokenCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 15 * 60 * 1000, // 15 minutes
    path: '/'
  };
}

function getRefreshTokenCookieOptions(rememberMe = false) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000,
    path: '/api/auth'
  };
}

function getCsrfCookieOptions() {
  return {
    httpOnly: false, // Readable by frontend Axios to echo in X-CSRF-Token header
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  };
}

function isSmtpConfigured() {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  if (!host || !user || !pass) return false;
  if (user === 'your_email@gmail.com' || pass === 'your_app_password') return false;
  return true;
}

// Send transactional auth email securely without ever logging secrets or tokens
async function sendAuthEmail({ to, subject, html, text, actionUrl, type }) {
  if (typeof testMailHook === 'function') {
    await testMailHook({ to, subject, html, text, actionUrl, type });
    return {
      success: true,
      delivered: true,
      mode: 'smtp_test'
    };
  }

  if (!isSmtpConfigured()) {
    // Log diagnostic notice only — never log raw tokens or verification links
    console.warn(`[UNIGIGS AUTH] Email delivery disabled for "${type || 'auth'}" (SMTP environment variables not configured).`);
    return {
      success: false,
      delivered: false,
      mode: 'not_configured',
      requiredEnvVars: REQUIRED_SMTP_ENV_VARS
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"UniGigs Security" <no-reply@unigigs.com>',
      to,
      subject,
      text,
      html
    });

    return {
      success: true,
      delivered: true,
      mode: 'smtp'
    };
  } catch (err) {
    console.error(`[UNIGIGS AUTH] Email delivery error for "${type || 'auth'}":`, err.message);
    return {
      success: false,
      delivered: false,
      mode: 'smtp_error'
    };
  }
}

module.exports = {
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  REQUIRED_SMTP_ENV_VARS,
  hashToken,
  generateRandomToken,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getAccessTokenCookieOptions,
  getRefreshTokenCookieOptions,
  getCsrfCookieOptions,
  isSmtpConfigured,
  sendAuthEmail,
  setTestMailHook
};
