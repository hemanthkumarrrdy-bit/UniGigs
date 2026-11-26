const db = require('../config/db');

// 1. GET CLIENT DETAILS
async function getClientById(req, res) {
  try {
    const store = db.getStore();
    const user = store.users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Client not found' });

    const profile = store.client_profiles.find(cp => cp.user_id === user.id) || {};
    const projects = store.projects.filter(p => p.client_id === user.id);
    const reviews = store.reviews.filter(r => r.reviewee_id === user.id);

    res.json({
      success: true,
      client: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        avatar_url: user.avatar_url,
        is_verified: user.is_verified,
        created_at: user.created_at,
        company_name: profile.company_name || user.full_name,
        company_website: profile.company_website,
        industry: profile.industry,
        company_size: profile.company_size,
        about_company: profile.about_company,
        total_spent: profile.total_spent || 0,
        posted_projects_count: projects.length,
        hired_freelancers_count: profile.hired_freelancers_count || 0,
        average_rating: profile.average_rating || 5.0,
        projects,
        reviews
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. UPDATE CLIENT PROFILE
async function updateClientProfile(req, res) {
  try {
    const store = db.getStore();
    let profile = store.client_profiles.find(cp => cp.user_id === req.user.id);

    if (!profile) {
      profile = {
        id: 'cp-' + Date.now(),
        user_id: req.user.id,
        created_at: new Date().toISOString()
      };
      store.client_profiles.push(profile);
    }

    const { company_name, company_website, industry, company_size, about_company } = req.body;
    if (company_name !== undefined) profile.company_name = company_name;
    if (company_website !== undefined) profile.company_website = company_website;
    if (industry !== undefined) profile.industry = industry;
    if (company_size !== undefined) profile.company_size = company_size;
    if (about_company !== undefined) profile.about_company = about_company;
    profile.updated_at = new Date().toISOString();

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Business profile updated successfully',
      profile
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getClientById,
  updateClientProfile
};
