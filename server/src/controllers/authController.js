const bcrypt = require('bcryptjs');
const db = require('../config/db');
const {
  REQUIRED_SMTP_ENV_VARS,
  hashToken,
  generateRandomToken,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getAccessTokenCookieOptions,
  getRefreshTokenCookieOptions,
  getCsrfCookieOptions,
  sendAuthEmail
} = require('../utils/authUtils');

// Precomputed dummy bcrypt hash for constant-time rejection when email does not exist
const DUMMY_BCRYPT_HASH = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

function sanitizeUser(user, profile = null) {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    avatar_url: user.avatar_url,
    is_verified: Boolean(user.is_verified),
    status: user.status || 'active',
    created_at: user.created_at,
    last_login_at: user.last_login_at || null,
    profile
  };
}

function validatePasswordStrength(password) {
  if (!password || typeof password !== 'string' || password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter (A-Z).' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter (a-z).' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number (0-9).' };
  }
  return { valid: true };
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof email === 'string' && emailRegex.test(email.trim().toLowerCase());
}

function setSessionCookies(res, accessToken, refreshToken, rememberMe = false) {
  const csrfToken = generateRandomToken(24);
  res.cookie('unigigs_access_token', accessToken, getAccessTokenCookieOptions());
  res.cookie('unigigs_refresh_token', refreshToken, getRefreshTokenCookieOptions(rememberMe));
  res.cookie('unigigs_csrf_token', csrfToken, getCsrfCookieOptions());
}

function clearSessionCookies(res) {
  res.clearCookie('unigigs_access_token', { path: '/' });
  res.clearCookie('unigigs_refresh_token', { path: '/api/auth' });
  res.clearCookie('unigigs_csrf_token', { path: '/' });
}

function parseRefreshCookie(req) {
  if (req.cookies && req.cookies.unigigs_refresh_token) {
    return req.cookies.unigigs_refresh_token;
  }
  if (req.headers.cookie) {
    const match = req.headers.cookie.match(/(^|;\s*)unigigs_refresh_token=([^;]*)/);
    if (match) return decodeURIComponent(match[2]);
  }
  return null;
}

// 0. GET CSRF TOKEN
async function getCsrfToken(req, res) {
  let csrfToken = req.cookies?.unigigs_csrf_token;
  if (!csrfToken) {
    csrfToken = generateRandomToken(24);
    res.cookie('unigigs_csrf_token', csrfToken, getCsrfCookieOptions());
  }
  return res.json({ success: true });
}

// 1. REGISTER
async function register(req, res) {
  try {
    const {
      full_name,
      email,
      phone,
      password,
      confirm_password,
      role,
      terms_accepted,
      skills,
      college,
      degree,
      company_name,
      industry
    } = req.body;

    if (!full_name || !String(full_name).trim() || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email address, password, and account role.'
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Administrator registration is restricted. Administrator accounts cannot be created publicly.'
      });
    }

    if (!['freelancer', 'client'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account role. Please select either 'freelancer' or 'client'."
      });
    }

    if (terms_accepted !== true) {
      return res.status(400).json({
        success: false,
        message: 'You must accept the Terms of Service and Privacy Policy to register.'
      });
    }

    const strengthCheck = validatePasswordStrength(password);
    if (!strengthCheck.valid) {
      return res.status(400).json({ success: false, message: strengthCheck.message });
    }

    if (password !== confirm_password) {
      return res.status(400).json({
        success: false,
        message: 'Password and Confirm Password do not match.'
      });
    }

    const cleanName = String(full_name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = phone ? String(phone).trim() : '';
    const password_hash = await bcrypt.hash(password, 10);

    const userId = 'usr-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const nowIso = new Date().toISOString();
    const rawVerificationToken = generateRandomToken(32);
    const verificationTokenHash = hashToken(rawVerificationToken);
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    let newUser = null;
    let createdProfile = null;

    if (db.isUsingPg()) {
      const existingRes = await db.query('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
      if (existingRes.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists. Please sign in.'
        });
      }

      await db.withTransaction(async (client) => {
        const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}`;
        const userRes = await client.query(
          `INSERT INTO users (id, full_name, email, password_hash, phone, role, avatar_url, is_verified, status, token_version, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE, 'active', 1, $8, $8)
           RETURNING *`,
          [userId, cleanName, cleanEmail, password_hash, cleanPhone, role, avatarUrl, nowIso]
        );
        newUser = userRes.rows[0];

        if (role === 'freelancer') {
          const fpId = 'fp-' + Date.now();
          const fpRes = await client.query(
            `INSERT INTO freelancer_profiles (id, user_id, headline, about_me, college, degree, graduation_year, hourly_rate, experience_level, profile_completion_percentage, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, 2026, 20, 'beginner', 50, $7, $7)
             RETURNING *`,
            [
              fpId,
              userId,
              'Student Freelancer & Emerging Professional',
              'Eager to apply university coursework and skills to practical digital projects.',
              college ? String(college).trim() : 'University Campus',
              degree ? String(degree).trim() : 'Bachelor of Science / Technology',
              nowIso
            ]
          );
          createdProfile = fpRes.rows[0];

          if (Array.isArray(skills) && skills.length > 0) {
            for (const skillVal of skills) {
              const skNameOrId = String(skillVal).trim();
              if (!skNameOrId) continue;
              const skRes = await client.query(
                'SELECT id FROM skills WHERE id = $1 OR LOWER(name) = LOWER($1) LIMIT 1',
                [skNameOrId]
              );
              if (skRes.rows[0]) {
                await client.query(
                  `INSERT INTO freelancer_skills (id, freelancer_id, skill_id, proficiency_level)
                   VALUES ($1, $2, $3, 'intermediate') ON CONFLICT DO NOTHING`,
                  ['fs-' + Date.now() + '-' + Math.floor(Math.random() * 10000), fpId, skRes.rows[0].id]
                );
              }
            }
          }
        } else {
          const cpId = 'cp-' + Date.now();
          const cpRes = await client.query(
            `INSERT INTO client_profiles (id, user_id, company_name, industry, company_size, about_company, created_at, updated_at)
             VALUES ($1, $2, $3, $4, '1-10 employees', $5, $6, $6)
             RETURNING *`,
            [
              cpId,
              userId,
              company_name ? String(company_name).trim() : `${cleanName} Ventures`,
              industry ? String(industry).trim() : 'Technology & Digital Services',
              'Collaborating with talented student freelancers for our business needs.',
              nowIso
            ]
          );
          createdProfile = cpRes.rows[0];
        }

        await client.query(
          `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
           VALUES ($1, $2, $3, $4, $5)`,
          ['evt-' + Date.now() + '-' + Math.floor(Math.random() * 1000), userId, verificationTokenHash, verificationExpires, nowIso]
        );

        await client.query(
          `INSERT INTO notifications (id, user_id, title, message, type, link, is_read, created_at)
           VALUES ($1, $2, $3, $4, 'system', '/verify-email', FALSE, $5)`,
          [
            'notif-' + Date.now(),
            userId,
            'Welcome to UniGigs!',
            `Welcome aboard, ${cleanName}! Verify your email address to activate your account.`,
            nowIso
          ]
        );
      });
    } else {
      const store = db.getStore();
      const existing = store.users.find(u => u.email.toLowerCase() === cleanEmail);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists. Please sign in.'
        });
      }

      await db.withTransaction(async () => {
        newUser = {
          id: userId,
          full_name: cleanName,
          email: cleanEmail,
          password_hash,
          phone: cleanPhone,
          role,
          avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}`,
          is_verified: false,
          token_version: 1,
          status: 'active',
          created_at: nowIso,
          updated_at: nowIso
        };
        store.users.push(newUser);

        if (role === 'freelancer') {
          const fpId = 'fp-' + Date.now();
          createdProfile = {
            id: fpId,
            user_id: userId,
            headline: 'Student Freelancer & Emerging Professional',
            about_me: 'Eager to apply university coursework and skills to practical digital projects.',
            college: college ? String(college).trim() : 'University Campus',
            degree: degree ? String(degree).trim() : 'Bachelor of Science / Technology',
            graduation_year: 2026,
            hourly_rate: 20,
            experience_level: 'beginner',
            completed_projects_count: 0,
            total_earnings: 0,
            average_rating: 5.0,
            total_reviews_count: 0,
            profile_completion_percentage: 50,
            created_at: nowIso
          };
          store.freelancer_profiles.push(createdProfile);

          if (Array.isArray(skills) && skills.length > 0) {
            const seenSkillIds = new Set();
            skills.forEach(skillVal => {
              const target = String(skillVal).trim().toLowerCase();
              if (!target) return;
              const matchedSkill = store.skills.find(
                s => s.id.toLowerCase() === target || s.name.toLowerCase() === target
              );
              if (matchedSkill && !seenSkillIds.has(matchedSkill.id)) {
                seenSkillIds.add(matchedSkill.id);
                store.freelancer_skills.push({
                  id: 'fs-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
                  freelancer_id: fpId,
                  skill_id: matchedSkill.id,
                  proficiency_level: 'intermediate'
                });
              }
            });
          }
        } else {
          createdProfile = {
            id: 'cp-' + Date.now(),
            user_id: userId,
            company_name: company_name ? String(company_name).trim() : `${cleanName} Ventures`,
            industry: industry ? String(industry).trim() : 'Technology & Digital Services',
            company_size: '1-10 employees',
            about_company: 'Collaborating with talented student freelancers for our business needs.',
            total_spent: 0,
            posted_projects_count: 0,
            hired_freelancers_count: 0,
            average_rating: 5.0,
            created_at: nowIso
          };
          store.client_profiles.push(createdProfile);
        }

        if (!Array.isArray(store.email_verification_tokens)) {
          store.email_verification_tokens = [];
        }
        store.email_verification_tokens.push({
          id: 'evt-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          user_id: userId,
          token_hash: verificationTokenHash,
          expires_at: verificationExpires,
          used_at: null,
          created_at: nowIso
        });

        store.notifications.push({
          id: 'notif-' + Date.now(),
          user_id: userId,
          title: 'Welcome to UniGigs!',
          message: `Welcome aboard, ${cleanName}! Verify your email address to activate your account.`,
          type: 'system',
          link: '/verify-email',
          is_read: false,
          created_at: nowIso
        });
      });
    }

    const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
    const verificationUrl = `${clientOrigin}/verify-email?token=${rawVerificationToken}&email=${encodeURIComponent(cleanEmail)}`;

    const emailResult = await sendAuthEmail({
      to: cleanEmail,
      subject: 'Verify your UniGigs Account',
      type: 'Account Email Verification',
      actionUrl: verificationUrl,
      text: `Hello ${cleanName},\n\nThank you for registering on UniGigs. Verify your email address within 24 hours by opening:\n${verificationUrl}\n\nThe UniGigs Team`,
      html: `<h2>Welcome to UniGigs, ${cleanName}!</h2><p>Please click the button below to verify your email address:</p><p><a href="${verificationUrl}" style="background-color:#A4002B;color:#ffffff;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:bold;">Verify My Email</a></p><p>This link expires in 24 hours.</p>`
    });

    return res.status(201).json({
      success: true,
      requiresEmailVerification: true,
      emailSent: Boolean(emailResult.delivered),
      emailDeliveryMode: emailResult.mode,
      requiredEnvVars: emailResult.delivered ? undefined : REQUIRED_SMTP_ENV_VARS,
      message: emailResult.delivered
        ? 'Account created successfully! Please check your email inbox for the verification link.'
        : 'Account created successfully, but email delivery (SMTP) is not configured on this server so no verification email was sent.',
      user: sanitizeUser(newUser, createdProfile)
    });
  } catch (err) {
    console.error('Error during registration:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Registration failed due to a server error. Please try again.'
    });
  }
}

// Helper to persist refresh session
async function createRefreshSession(user, refreshToken, req, rememberMe) {
  const sessionId = 'rs-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000).toISOString();
  const nowIso = new Date().toISOString();
  const userAgent = req.headers['user-agent'] || '';
  const ipAddress = req.ip || '';

  if (db.isUsingPg()) {
    await db.query(
      `INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at, user_agent, ip_address, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [sessionId, user.id, tokenHash, expiresAt, userAgent, ipAddress, nowIso]
    );
    await db.query('UPDATE users SET last_login_at = $1, updated_at = $1 WHERE id = $2', [nowIso, user.id]);
  } else {
    const store = db.getStore();
    if (!Array.isArray(store.refresh_sessions)) store.refresh_sessions = [];

    // Keep at most 5 active sessions per user
    const activeForUser = store.refresh_sessions.filter(
      rs => rs.user_id === user.id && !rs.revoked_at && new Date(rs.expires_at) > new Date()
    );
    if (activeForUser.length >= 5) {
      activeForUser[0].revoked_at = nowIso;
    }

    store.refresh_sessions.push({
      id: sessionId,
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
      revoked_at: null,
      replaced_by_session_id: null,
      user_agent: userAgent,
      ip_address: ipAddress,
      created_at: nowIso
    });
    user.last_login_at = nowIso;
    db.saveLocalStore();
  }
}

// 2. LOGIN
async function login(req, res) {
  try {
    const { email, password, remember_me } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email address and password.'
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    let user = null;
    let profile = null;

    if (db.isUsingPg()) {
      const uRes = await db.query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
      user = uRes.rows[0] || null;
    } else {
      const store = db.getStore();
      user = store.users.find(u => u.email.toLowerCase() === cleanEmail) || null;
    }

    // Always execute bcrypt compare to prevent timing-based email enumeration
    const hashToCheck = user ? user.password_hash : DUMMY_BCRYPT_HASH;
    const isMatch = await bcrypt.compare(password, hashToCheck);

    if (!user || !isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'This account has been suspended by an administrator. Please contact support.'
      });
    }

    // Checked AFTER password verification so attackers cannot enumerate admin emails
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Administrator accounts must sign in via the restricted admin portal.'
      });
    }

    if (!user.is_verified) {
      return res.status(403).json({
        success: false,
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Your email address has not been verified yet. Please verify your email before signing in.'
      });
    }

    const rememberMe = Boolean(remember_me);
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user, rememberMe);

    await createRefreshSession(user, refreshToken, req, rememberMe);
    setSessionCookies(res, accessToken, refreshToken, rememberMe);

    if (db.isUsingPg()) {
      if (user.role === 'freelancer') {
        const fpRes = await db.query('SELECT * FROM freelancer_profiles WHERE user_id = $1 LIMIT 1', [user.id]);
        profile = fpRes.rows[0] || null;
      } else if (user.role === 'client') {
        const cpRes = await db.query('SELECT * FROM client_profiles WHERE user_id = $1 LIMIT 1', [user.id]);
        profile = cpRes.rows[0] || null;
      }
    } else {
      const store = db.getStore();
      if (user.role === 'freelancer') {
        profile = store.freelancer_profiles.find(fp => fp.user_id === user.id) || null;
      } else if (user.role === 'client') {
        profile = store.client_profiles.find(cp => cp.user_id === user.id) || null;
      }
    }

    return res.json({
      success: true,
      user: sanitizeUser(user, profile)
    });
  } catch (err) {
    console.error('Error during login:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed due to a server error. Please try again.'
    });
  }
}

// 2b. RESTRICTED ADMIN LOGIN
async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide administrator email and password.'
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    let user = null;

    if (db.isUsingPg()) {
      const uRes = await db.query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
      user = uRes.rows[0] || null;
    } else {
      const store = db.getStore();
      user = store.users.find(u => u.email.toLowerCase() === cleanEmail) || null;
    }

    const hashToCheck = user ? user.password_hash : DUMMY_BCRYPT_HASH;
    const isMatch = await bcrypt.compare(password, hashToCheck);

    if (!user || user.role !== 'admin' || !isMatch) {
      return res.status(403).json({
        success: false,
        message: 'Invalid administrator credentials or insufficient privileges.'
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'This administrator account has been suspended.'
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user, false);

    await createRefreshSession(user, refreshToken, req, false);
    setSessionCookies(res, accessToken, refreshToken, false);

    return res.json({
      success: true,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Error during admin login:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Administrator authentication failed.'
    });
  }
}

// 3. GET CURRENT USER (ME)
async function getMe(req, res) {
  try {
    let user = null;
    let profile = null;

    if (db.isUsingPg()) {
      const uRes = await db.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [req.user.id]);
      user = uRes.rows[0] || null;
      if (!user) return res.status(404).json({ success: false, message: 'User account not found.' });

      if (user.role === 'freelancer') {
        const fpRes = await db.query('SELECT * FROM freelancer_profiles WHERE user_id = $1 LIMIT 1', [user.id]);
        profile = fpRes.rows[0] || {};
      } else if (user.role === 'client') {
        const cpRes = await db.query('SELECT * FROM client_profiles WHERE user_id = $1 LIMIT 1', [user.id]);
        profile = cpRes.rows[0] || {};
      }
    } else {
      const store = db.getStore();
      user = store.users.find(u => u.id === req.user.id);
      if (!user) return res.status(404).json({ success: false, message: 'User account not found.' });

      if (user.role === 'freelancer') {
        profile = store.freelancer_profiles.find(fp => fp.user_id === user.id) || {};
      } else if (user.role === 'client') {
        profile = store.client_profiles.find(cp => cp.user_id === user.id) || {};
      }
    }

    return res.json({
      success: true,
      user: sanitizeUser(user, profile)
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve current session user.' });
  }
}

// 4. VERIFY EMAIL
async function verifyEmail(req, res) {
  try {
    const token = req.body.token || req.query.token;

    if (!token || typeof token !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'A valid verification token is required.'
      });
    }

    const tokenHash = hashToken(token.trim());
    const now = new Date();
    const nowIso = now.toISOString();

    if (db.isUsingPg()) {
      const tokenRes = await db.query(
        'SELECT * FROM email_verification_tokens WHERE token_hash = $1 LIMIT 1',
        [tokenHash]
      );
      const tokenRecord = tokenRes.rows[0];

      if (!tokenRecord || tokenRecord.used_at) {
        return res.status(400).json({
          success: false,
          message: 'This verification link is invalid or has already been used.'
        });
      }

      if (new Date(tokenRecord.expires_at) < now) {
        return res.status(400).json({
          success: false,
          code: 'TOKEN_EXPIRED',
          message: 'This verification link has expired. Please request a new verification email.'
        });
      }

      let verifiedUser = null;
      await db.withTransaction(async (client) => {
        await client.query(
          'UPDATE email_verification_tokens SET used_at = $1 WHERE id = $2',
          [nowIso, tokenRecord.id]
        );
        const uRes = await client.query(
          'UPDATE users SET is_verified = TRUE, updated_at = $1 WHERE id = $2 RETURNING *',
          [nowIso, tokenRecord.user_id]
        );
        verifiedUser = uRes.rows[0];
      });

      return res.json({
        success: true,
        message: 'Email address verified successfully! You can now sign in to your account.',
        user: sanitizeUser(verifiedUser)
      });
    } else {
      const store = db.getStore();
      const tokens = store.email_verification_tokens || [];
      const tokenRecord = tokens.find(t => t.token_hash === tokenHash);

      if (!tokenRecord || tokenRecord.used_at) {
        return res.status(400).json({
          success: false,
          message: 'This verification link is invalid or has already been used.'
        });
      }

      if (new Date(tokenRecord.expires_at) < now) {
        return res.status(400).json({
          success: false,
          code: 'TOKEN_EXPIRED',
          message: 'This verification link has expired. Please request a new verification email.'
        });
      }

      const user = store.users.find(u => u.id === tokenRecord.user_id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'Associated account no longer exists.' });
      }

      await db.withTransaction(async () => {
        tokenRecord.used_at = nowIso;
        user.is_verified = true;
        user.updated_at = nowIso;
        store.notifications.push({
          id: 'notif-' + Date.now(),
          user_id: user.id,
          title: 'Email Verified!',
          message: 'Your email address has been verified. Your account is now active.',
          type: 'system',
          link: user.role === 'freelancer' ? '/freelancer/dashboard' : '/client/dashboard',
          is_read: false,
          created_at: nowIso
        });
      });

      return res.json({
        success: true,
        message: 'Email address verified successfully! You can now sign in to your account.',
        user: sanitizeUser(user)
      });
    }
  } catch (err) {
    console.error('Error verifying email:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Email verification failed due to a server error.'
    });
  }
}

// 5. RESEND VERIFICATION EMAIL
async function resendVerification(req, res) {
  try {
    const { email } = req.body;

    if (!email || !validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const nowIso = new Date().toISOString();
    const rawVerificationToken = generateRandomToken(32);
    const tokenHash = hashToken(rawVerificationToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    let user = null;

    if (db.isUsingPg()) {
      const uRes = await db.query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
      user = uRes.rows[0] || null;
      if (user && !user.is_verified) {
        await db.withTransaction(async (client) => {
          await client.query(
            'UPDATE email_verification_tokens SET used_at = $1 WHERE user_id = $2 AND used_at IS NULL',
            [nowIso, user.id]
          );
          await client.query(
            `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
             VALUES ($1, $2, $3, $4, $5)`,
            ['evt-' + Date.now() + '-' + Math.floor(Math.random() * 1000), user.id, tokenHash, expiresAt, nowIso]
          );
        });
      }
    } else {
      const store = db.getStore();
      user = store.users.find(u => u.email.toLowerCase() === cleanEmail) || null;
      if (user && !user.is_verified) {
        await db.withTransaction(async () => {
          if (!Array.isArray(store.email_verification_tokens)) {
            store.email_verification_tokens = [];
          }
          store.email_verification_tokens
            .filter(t => t.user_id === user.id && !t.used_at)
            .forEach(t => { t.used_at = nowIso; });
          store.email_verification_tokens.push({
            id: 'evt-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            user_id: user.id,
            token_hash: tokenHash,
            expires_at: expiresAt,
            used_at: null,
            created_at: nowIso
          });
        });
      }
    }

    if (!user) {
      return res.json({
        success: true,
        emailSent: false,
        message: 'If an unverified account with this email exists and email delivery is configured, a verification link will be sent.'
      });
    }

    if (user.is_verified) {
      return res.json({
        success: true,
        alreadyVerified: true,
        message: 'This account email is already verified. You can sign in directly.'
      });
    }

    const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
    const verificationUrl = `${clientOrigin}/verify-email?token=${rawVerificationToken}&email=${encodeURIComponent(cleanEmail)}`;

    const emailResult = await sendAuthEmail({
      to: cleanEmail,
      subject: 'UniGigs: New Email Verification Link',
      type: 'Resend Email Verification',
      actionUrl: verificationUrl,
      text: `Hello ${user.full_name},\n\nUse this link within 24 hours to verify your email address:\n${verificationUrl}\n\nThe UniGigs Team`
    });

    return res.json({
      success: true,
      emailSent: Boolean(emailResult.delivered),
      emailDeliveryMode: emailResult.mode,
      requiredEnvVars: emailResult.delivered ? undefined : REQUIRED_SMTP_ENV_VARS,
      message: emailResult.delivered
        ? 'A new verification link has been sent to your email address.'
        : 'Email delivery (SMTP) is not configured on this server, so no verification email could be sent.'
    });
  } catch (err) {
    console.error('Error resending verification:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to process verification email request.'
    });
  }
}

// 6. FORGOT PASSWORD
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email || !validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const nowIso = new Date().toISOString();
    const rawResetToken = generateRandomToken(32);
    const tokenHash = hashToken(rawResetToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

    let user = null;

    if (db.isUsingPg()) {
      const uRes = await db.query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
      user = uRes.rows[0] || null;
      if (user) {
        await db.withTransaction(async (client) => {
          await client.query(
            'UPDATE password_reset_tokens SET used_at = $1 WHERE user_id = $2 AND used_at IS NULL',
            [nowIso, user.id]
          );
          await client.query(
            `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
             VALUES ($1, $2, $3, $4, $5)`,
            ['prt-' + Date.now() + '-' + Math.floor(Math.random() * 1000), user.id, tokenHash, expiresAt, nowIso]
          );
        });
      }
    } else {
      const store = db.getStore();
      user = store.users.find(u => u.email.toLowerCase() === cleanEmail) || null;
      if (user) {
        await db.withTransaction(async () => {
          if (!Array.isArray(store.password_reset_tokens)) {
            store.password_reset_tokens = [];
          }
          store.password_reset_tokens
            .filter(t => t.user_id === user.id && !t.used_at)
            .forEach(t => { t.used_at = nowIso; });
          store.password_reset_tokens.push({
            id: 'prt-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            user_id: user.id,
            token_hash: tokenHash,
            expires_at: expiresAt,
            used_at: null,
            created_at: nowIso
          });
        });
      }
    }

    let emailResult = { delivered: false, mode: 'not_configured' };
    if (user) {
      const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
      const resetUrl = `${clientOrigin}/reset-password?token=${rawResetToken}`;

      emailResult = await sendAuthEmail({
        to: cleanEmail,
        subject: 'UniGigs: Password Reset Request',
        type: 'Password Recovery',
        actionUrl: resetUrl,
        text: `Hello ${user.full_name},\n\nYou requested a password reset. Use this link within 1 hour to choose a new password:\n${resetUrl}\n\nIf you did not request this, ignore this email.\n\nThe UniGigs Security Team`
      });
    } else {
      const { isSmtpConfigured } = require('../utils/authUtils');
      emailResult = isSmtpConfigured()
        ? { delivered: true, mode: 'smtp' }
        : { delivered: false, mode: 'not_configured' };
    }

    return res.json({
      success: true,
      emailSent: Boolean(emailResult.delivered),
      emailDeliveryMode: emailResult.mode,
      requiredEnvVars: emailResult.delivered ? undefined : REQUIRED_SMTP_ENV_VARS,
      message: emailResult.delivered
        ? 'If an account with that email exists, password reset instructions have been sent.'
        : 'Password reset cannot be emailed because SMTP delivery is not configured on this server.'
    });
  } catch (err) {
    console.error('Error in forgotPassword:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Password recovery request failed due to a server error.'
    });
  }
}

// 7. RESET PASSWORD
async function resetPassword(req, res) {
  try {
    const { token, new_password, confirm_password } = req.body;

    if (!token || typeof token !== 'string' || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'A valid reset token and new password are required.'
      });
    }

    const strengthCheck = validatePasswordStrength(new_password);
    if (!strengthCheck.valid) {
      return res.status(400).json({ success: false, message: strengthCheck.message });
    }

    if (new_password !== confirm_password) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirm password do not match.'
      });
    }

    const tokenHash = hashToken(token.trim());
    const now = new Date();
    const nowIso = now.toISOString();
    const passwordHash = await bcrypt.hash(new_password, 10);

    if (db.isUsingPg()) {
      const prtRes = await db.query(
        'SELECT * FROM password_reset_tokens WHERE token_hash = $1 LIMIT 1',
        [tokenHash]
      );
      const tokenRecord = prtRes.rows[0];

      if (!tokenRecord || tokenRecord.used_at) {
        return res.status(400).json({
          success: false,
          message: 'Password reset link is invalid or has already been used.'
        });
      }

      if (new Date(tokenRecord.expires_at) < now) {
        return res.status(400).json({
          success: false,
          code: 'TOKEN_EXPIRED',
          message: 'Password reset link has expired. Please request a new reset link.'
        });
      }

      await db.withTransaction(async (client) => {
        await client.query(
          'UPDATE password_reset_tokens SET used_at = $1 WHERE id = $2',
          [nowIso, tokenRecord.id]
        );
        await client.query(
          'UPDATE users SET password_hash = $1, token_version = token_version + 1, updated_at = $2 WHERE id = $3',
          [passwordHash, nowIso, tokenRecord.user_id]
        );
        await client.query(
          'UPDATE refresh_sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL',
          [nowIso, tokenRecord.user_id]
        );
      });
    } else {
      const store = db.getStore();
      const tokens = store.password_reset_tokens || [];
      const tokenRecord = tokens.find(t => t.token_hash === tokenHash);

      if (!tokenRecord || tokenRecord.used_at) {
        return res.status(400).json({
          success: false,
          message: 'Password reset link is invalid or has already been used.'
        });
      }

      if (new Date(tokenRecord.expires_at) < now) {
        return res.status(400).json({
          success: false,
          code: 'TOKEN_EXPIRED',
          message: 'Password reset link has expired. Please request a new reset link.'
        });
      }

      const user = store.users.find(u => u.id === tokenRecord.user_id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'Account not found.' });
      }

      await db.withTransaction(async () => {
        tokenRecord.used_at = nowIso;
        user.password_hash = passwordHash;
        user.token_version = (user.token_version || 1) + 1;
        user.updated_at = nowIso;
        (store.refresh_sessions || [])
          .filter(rs => rs.user_id === user.id && !rs.revoked_at)
          .forEach(rs => { rs.revoked_at = nowIso; });
      });
    }

    clearSessionCookies(res);

    return res.json({
      success: true,
      message: 'Your password has been reset successfully. Please sign in with your new password.'
    });
  } catch (err) {
    console.error('Error resetting password:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Password reset failed due to a server error.'
    });
  }
}

// 8. REFRESH TOKEN (ROTATION + REUSE DETECTION)
async function refreshToken(req, res) {
  try {
    const rawRefreshToken = parseRefreshCookie(req);
    if (!rawRefreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Session refresh token missing. Please sign in again.'
      });
    }

    const decoded = verifyRefreshToken(rawRefreshToken);
    if (!decoded) {
      clearSessionCookies(res);
      return res.status(401).json({
        success: false,
        message: 'Your session has expired. Please sign in again.'
      });
    }

    const tokenHash = hashToken(rawRefreshToken);
    const now = new Date();
    const nowIso = now.toISOString();

    let user = null;
    let sessionRecord = null;

    if (db.isUsingPg()) {
      const uRes = await db.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [decoded.id]);
      user = uRes.rows[0] || null;
      const rsRes = await db.query('SELECT * FROM refresh_sessions WHERE token_hash = $1 LIMIT 1', [tokenHash]);
      sessionRecord = rsRes.rows[0] || null;
    } else {
      const store = db.getStore();
      user = store.users.find(u => u.id === decoded.id) || null;
      sessionRecord = (store.refresh_sessions || []).find(rs => rs.token_hash === tokenHash) || null;
    }

    if (!user || user.status === 'suspended' || (decoded.tokenVersion || 1) !== (user.token_version || 1)) {
      clearSessionCookies(res);
      return res.status(401).json({ success: false, message: 'Session invalidated. Please sign in again.' });
    }

    if (!sessionRecord || sessionRecord.revoked_at || new Date(sessionRecord.expires_at) < now) {
      // If a previously rotated/revoked token is replayed, revoke all sessions for safety
      if (sessionRecord && sessionRecord.revoked_at) {
        if (db.isUsingPg()) {
          await db.query(
            'UPDATE refresh_sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL',
            [nowIso, user.id]
          );
        } else {
          const store = db.getStore();
          (store.refresh_sessions || [])
            .filter(rs => rs.user_id === user.id && !rs.revoked_at)
            .forEach(rs => { rs.revoked_at = nowIso; });
          db.saveLocalStore();
        }
      }
      clearSessionCookies(res);
      return res.status(401).json({
        success: false,
        message: 'Refresh token is invalid or revoked. Please sign in again.'
      });
    }

    // Rotate refresh token
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user, false);
    const newSessionId = 'rs-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
    const newHash = hashToken(newRefreshToken);
    const newExpiresAt = sessionRecord.expires_at; // Preserve original max session window

    if (db.isUsingPg()) {
      await db.withTransaction(async (client) => {
        await client.query(
          'UPDATE refresh_sessions SET revoked_at = $1, replaced_by_session_id = $2 WHERE id = $3',
          [nowIso, newSessionId, sessionRecord.id]
        );
        await client.query(
          `INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at, user_agent, ip_address, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [newSessionId, user.id, newHash, newExpiresAt, req.headers['user-agent'] || '', req.ip || '', nowIso]
        );
      });
    } else {
      const store = db.getStore();
      await db.withTransaction(async () => {
        sessionRecord.revoked_at = nowIso;
        sessionRecord.replaced_by_session_id = newSessionId;
        store.refresh_sessions.push({
          id: newSessionId,
          user_id: user.id,
          token_hash: newHash,
          expires_at: newExpiresAt,
          revoked_at: null,
          replaced_by_session_id: null,
          user_agent: req.headers['user-agent'] || '',
          ip_address: req.ip || '',
          created_at: nowIso
        });
      });
    }

    setSessionCookies(res, newAccessToken, newRefreshToken, false);

    return res.json({
      success: true,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Error refreshing session:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to refresh authentication session.' });
  }
}

// 9. LOGOUT
async function logout(req, res) {
  try {
    const rawRefreshToken = parseRefreshCookie(req);
    const nowIso = new Date().toISOString();

    if (rawRefreshToken) {
      const tokenHash = hashToken(rawRefreshToken);
      if (db.isUsingPg()) {
        await db.query(
          'UPDATE refresh_sessions SET revoked_at = $1 WHERE token_hash = $2 AND revoked_at IS NULL',
          [nowIso, tokenHash]
        );
      } else {
        const store = db.getStore();
        const session = (store.refresh_sessions || []).find(rs => rs.token_hash === tokenHash && !rs.revoked_at);
        if (session) {
          session.revoked_at = nowIso;
          db.saveLocalStore();
        }
      }
    }

    clearSessionCookies(res);

    return res.json({
      success: true,
      message: 'Successfully signed out and invalidated session.'
    });
  } catch (err) {
    clearSessionCookies(res);
    return res.status(500).json({ success: false, message: 'Logout encountered an error.' });
  }
}

module.exports = {
  getCsrfToken,
  register,
  login,
  adminLogin,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout
};
