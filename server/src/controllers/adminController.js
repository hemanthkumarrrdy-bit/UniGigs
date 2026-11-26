const db = require('../config/db');

// 1. ADMIN ANALYTICS & STATS
async function getAdminStats(req, res) {
  try {
    const store = db.getStore();

    const totalUsers = store.users.length;
    const freelancersCount = store.users.filter(u => u.role === 'freelancer').length;
    const clientsCount = store.users.filter(u => u.role === 'client').length;
    const totalProjects = store.projects.length;
    const activeProjects = store.projects.filter(p => p.status === 'In Progress' || p.status === 'Open').length;
    const completedProjects = store.projects.filter(p => p.status === 'Completed').length;
    const totalApplications = store.applications.length;

    // Financial analytics
    const totalGrossRevenue = store.payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
    const platformCommissionEarned = store.payments.reduce((sum, p) => sum + parseFloat(p.platform_fee || 0), 0);
    const activeContracts = store.contracts.filter(c => c.status === 'In Progress').length;

    // Monthly growth demo projection
    const monthlyStats = [
      { month: 'Jun', users: 120, revenue: 1400, projects: 15 },
      { month: 'Jul', users: 180, revenue: 2200, projects: 24 },
      { month: 'Aug', users: 260, revenue: 3100, projects: 38 },
      { month: 'Sep', users: 340, revenue: 4200, projects: 45 },
      { month: 'Oct', users: 490, revenue: 5800, projects: 62 },
      { month: 'Nov', users: totalUsers + 540, revenue: totalGrossRevenue + 6800, projects: totalProjects + 70 }
    ];

    res.json({
      success: true,
      stats: {
        totalUsers,
        freelancersCount,
        clientsCount,
        totalProjects,
        activeProjects,
        completedProjects,
        totalApplications,
        activeContracts,
        totalGrossRevenue: parseFloat(totalGrossRevenue.toFixed(2)),
        platformCommissionEarned: parseFloat(platformCommissionEarned.toFixed(2)),
        monthlyStats
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. GET USERS FOR ADMIN MANAGEMENT
async function getUsers(req, res) {
  try {
    const { role, status, search } = req.query;
    const store = db.getStore();

    let users = store.users.map(u => {
      let profile = {};
      if (u.role === 'freelancer') {
        profile = store.freelancer_profiles.find(fp => fp.user_id === u.id) || {};
      } else if (u.role === 'client') {
        profile = store.client_profiles.find(cp => cp.user_id === u.id) || {};
      }
      return {
        id: u.id,
        full_name: u.full_name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        avatar_url: u.avatar_url,
        is_verified: u.is_verified,
        status: u.status || 'active',
        created_at: u.created_at,
        profile
      };
    });

    if (role && role !== 'all') {
      users = users.filter(u => u.role === role);
    }
    if (status && status !== 'all') {
      users = users.filter(u => u.status === status);
    }
    if (search && search.trim()) {
      const q = search.toLowerCase();
      users = users.filter(u => u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }

    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. UPDATE USER STATUS (Suspend or Activate)
async function updateUserStatus(req, res) {
  try {
    const { status } = req.body;
    const store = db.getStore();
    const user = store.users.find(u => u.id === req.params.id);

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot modify admin account' });

    user.status = status;
    db.saveLocalStore();

    res.json({ success: true, message: `User status changed to ${status}`, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. TOGGLE USER VERIFICATION
async function toggleUserVerification(req, res) {
  try {
    const store = db.getStore();
    const user = store.users.find(u => u.id === req.params.id);

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.is_verified = !user.is_verified;
    db.saveLocalStore();

    res.json({
      success: true,
      message: user.is_verified ? 'User verified successfully' : 'User unverified',
      is_verified: user.is_verified
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 5. GET ALL PROJECTS FOR MODERATION
async function getAdminProjects(req, res) {
  try {
    const store = db.getStore();
    const projects = store.projects.map(p => {
      const client = store.users.find(u => u.id === p.client_id) || {};
      return {
        ...p,
        client_name: client.full_name,
        client_email: client.email
      };
    });

    res.json({ success: true, projects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 6. DELETE PROJECT (Admin Moderation)
async function deleteAdminProject(req, res) {
  try {
    const store = db.getStore();
    const index = store.projects.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Project not found' });

    store.projects.splice(index, 1);
    db.saveLocalStore();

    res.json({ success: true, message: 'Project removed by moderator' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 7. GET DISPUTES
async function getDisputes(req, res) {
  try {
    const store = db.getStore();
    const disputes = store.disputes || [];
    res.json({ success: true, disputes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 8. RESOLVE DISPUTE
async function resolveDispute(req, res) {
  try {
    const { resolution_notes, status = 'Resolved' } = req.body;
    const store = db.getStore();
    const dispute = (store.disputes || []).find(d => d.id === req.params.id);
    if (!dispute) return res.status(404).json({ success: false, message: 'Dispute not found' });

    dispute.status = status;
    dispute.resolution_notes = resolution_notes;
    dispute.updated_at = new Date().toISOString();
    db.saveLocalStore();

    res.json({ success: true, message: 'Dispute updated successfully', dispute });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 9. GET TRANSACTIONS
async function getTransactions(req, res) {
  try {
    const store = db.getStore();
    const payments = store.payments.map(p => {
      const client = store.users.find(u => u.id === p.client_id) || {};
      const freelancer = store.users.find(u => u.id === p.freelancer_id) || {};
      const contract = store.contracts.find(c => c.id === p.contract_id) || {};
      return {
        ...p,
        client_name: client.full_name,
        freelancer_name: freelancer.full_name,
        contract_title: contract.title
      };
    });

    res.json({ success: true, transactions: payments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 10. GET PLATFORM SETTINGS
async function getSettings(req, res) {
  try {
    const store = db.getStore();
    res.json({ success: true, settings: store.platform_settings || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 11. UPDATE PLATFORM SETTING
async function updateSetting(req, res) {
  try {
    const { key, value } = req.body;
    const store = db.getStore();
    let setting = store.platform_settings.find(s => s.key === key);
    if (setting) {
      setting.value = String(value);
      setting.updated_at = new Date().toISOString();
    } else {
      setting = { key, value: String(value), updated_at: new Date().toISOString() };
      store.platform_settings.push(setting);
    }
    db.saveLocalStore();

    res.json({ success: true, message: 'Platform setting updated', setting });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 12. CLEAR OR RESEED PLATFORM DATA
async function clearPlatformData(req, res) {
  try {
    const { mode = 'clean-slate' } = req.body;
    const store = db.getStore();

    if (mode === 'reseed') {
      const { seed } = require('../config/seed');
      await seed();
      return res.json({ success: true, message: 'Database reset to original clean seed data!' });
    }

    // Default clean-slate: wipe all projects, applications, contracts, submissions, messages, payments, reviews, notifications
    store.projects = [];
    store.project_skills = [];
    store.applications = [];
    store.proposals = [];
    store.contracts = [];
    store.milestones = [];
    store.submissions = [];
    store.conversations = [];
    store.conversation_members = [];
    store.messages = [];
    store.payments = [];
    store.payment_events = [];
    store.reviews = [];
    store.notifications = [];
    store.portfolio_projects = [];

    // Reset profile stats
    store.freelancer_profiles.forEach(fp => {
      fp.completed_projects_count = 0;
      fp.total_earnings = 0;
      fp.average_rating = 5.0;
      fp.total_reviews_count = 0;
    });

    store.client_profiles.forEach(cp => {
      cp.total_spent = 0;
      cp.posted_projects_count = 0;
      cp.hired_freelancers_count = 0;
      cp.average_rating = 5.0;
    });

    if (mode === 'wipe-all-users') {
      store.users = store.users.filter(u => u.role === 'admin');
      store.freelancer_profiles = [];
      store.client_profiles = [];
    }

    db.saveLocalStore();
    res.json({ success: true, message: `Platform data cleared (mode: ${mode}). Ready for clean testing!` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getAdminStats,
  getUsers,
  updateUserStatus,
  toggleUserVerification,
  getAdminProjects,
  deleteAdminProject,
  getDisputes,
  resolveDispute,
  getTransactions,
  getSettings,
  updateSetting,
  clearPlatformData
};
