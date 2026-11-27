const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

// Generate JWT Token
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

// 1. REGISTER
async function register(req, res) {
  try {
    const { full_name, email, password, confirm_password, role, phone } = req.body;

    if (!full_name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    if (confirm_password && password !== confirm_password) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Administrator registration is restricted. Administrator accounts must be provisioned directly by system administrators.'
      });
    }

    const validRoles = ['freelancer', 'client'];
    const assignedRole = validRoles.includes(role) ? role : 'freelancer';

    const store = db.getStore();
    const existing = store.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const userId = 'usr-' + Date.now();

    const newUser = {
      id: userId,
      full_name,
      email: email.toLowerCase(),
      password_hash,
      phone: phone || '',
      role: assignedRole,
      avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(full_name)}`,
      is_verified: true, // Auto-verified for student accessibility demo
      status: 'active',
      created_at: new Date().toISOString()
    };

    store.users.push(newUser);

    // Create corresponding profile
    if (newUser.role === 'freelancer') {
      store.freelancer_profiles.push({
        id: 'fp-' + Date.now(),
        user_id: userId,
        headline: 'Student Freelancer & Emerging Professional',
        about_me: 'Eager to apply my university coursework to practical digital projects.',
        college: 'University Campus',
        degree: 'Bachelor of Technology / Science',
        graduation_year: 2026,
        hourly_rate: 20,
        experience_level: 'beginner',
        completed_projects_count: 0,
        total_earnings: 0,
        average_rating: 5.0,
        total_reviews_count: 0,
        profile_completion_percentage: 50,
        created_at: new Date().toISOString()
      });
    } else {
      store.client_profiles.push({
        id: 'cp-' + Date.now(),
        user_id: userId,
        company_name: full_name + ' Ventures',
        industry: 'Technology & Digital Services',
        company_size: '1-10 employees',
        about_company: 'Collaborating with talented student freelancers for our business needs.',
        total_spent: 0,
        posted_projects_count: 0,
        hired_freelancers_count: 0,
        average_rating: 5.0,
        created_at: new Date().toISOString()
      });
    }

    // Add welcome notification
    store.notifications.push({
      id: 'notif-' + Date.now(),
      user_id: userId,
      title: 'Welcome to UniGigs! 🎓',
      message: `Welcome aboard, ${full_name}! Complete your profile to start unlocking opportunities.`,
      type: 'system',
      link: newUser.role === 'freelancer' ? '/freelancer/profile' : '/client/post-project',
      is_read: false,
      created_at: new Date().toISOString()
    });

    db.saveLocalStore();

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id,
        full_name: newUser.full_name,
        email: newUser.email,
        role: newUser.role,
        avatar_url: newUser.avatar_url,
        is_verified: newUser.is_verified
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. LOGIN
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const store = db.getStore();
    const user = store.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'This account has been suspended by an administrator.' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Administrator accounts must sign in via the restricted admin portal at /admin/login.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
        is_verified: user.is_verified
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2b. RESTRICTED ADMIN LOGIN
async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide administrator email and password.' });
    }

    const store = db.getStore();
    const user = store.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied. Administrator privileges required.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'This administrator account has been suspended.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid administrator credentials.' });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
        is_verified: user.is_verified
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. GET CURRENT USER (ME)
async function getMe(req, res) {
  try {
    const store = db.getStore();
    const user = store.users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    let profile = null;
    if (user.role === 'freelancer') {
      profile = store.freelancer_profiles.find(fp => fp.user_id === user.id) || {};
    } else if (user.role === 'client') {
      profile = store.client_profiles.find(cp => cp.user_id === user.id) || {};
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar_url: user.avatar_url,
        is_verified: user.is_verified,
        status: user.status,
        created_at: user.created_at,
        profile
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. FORGOT PASSWORD
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    const store = db.getStore();
    const user = store.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());

    if (!user) {
      // Return success to avoid email enumeration
      return res.json({
        success: true,
        message: 'If an account with that email exists, password reset instructions have been sent.'
      });
    }

    const resetToken = 'reset_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
    user.reset_password_token = resetToken;
    user.reset_password_expires = new Date(Date.now() + 3600000).toISOString(); // 1 hr
    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Password reset link sent to your email address.',
      demoResetToken: resetToken // Included for easy demo testing
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 5. RESET PASSWORD
async function resetPassword(req, res) {
  try {
    const { token, new_password } = req.body;
    if (!token || !new_password || new_password.length < 6) {
      return res.status(400).json({ success: false, message: 'Invalid reset token or password too short.' });
    }

    const store = db.getStore();
    const user = store.users.find(u => u.reset_password_token === token);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Password reset token is invalid or has expired.' });
    }

    user.password_hash = await bcrypt.hash(new_password, 10);
    user.reset_password_token = null;
    user.reset_password_expires = null;
    db.saveLocalStore();

    res.json({ success: true, message: 'Your password has been successfully reset. Please log in.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  register,
  login,
  adminLogin,
  getMe,
  forgotPassword,
  resetPassword
};
