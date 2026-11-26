const db = require('../config/db');

// Helper to format full freelancer profile with skills and portfolio
function enrichFreelancer(profile, store) {
  const user = store.users.find(u => u.id === profile.user_id) || {};
  
  // Find skills
  const fSkills = store.freelancer_skills
    .filter(fs => fs.freelancer_id === profile.id)
    .map(fs => {
      const skill = store.skills.find(s => s.id === fs.skill_id);
      return skill ? { ...skill, proficiency_level: fs.proficiency_level } : null;
    })
    .filter(Boolean);

  // If no relational records, assign default popular skills based on headline
  let skills = fSkills;
  if (!skills.length) {
    if (profile.headline && profile.headline.toLowerCase().includes('react')) {
      skills = store.skills.filter(s => ['React.js', 'Node.js', 'JavaScript', 'Tailwind CSS'].includes(s.name));
    } else if (profile.headline && profile.headline.toLowerCase().includes('design')) {
      skills = store.skills.filter(s => ['Figma', 'UI/UX Design', 'Graphic Design'].includes(s.name));
    } else if (profile.headline && profile.headline.toLowerCase().includes('ai')) {
      skills = store.skills.filter(s => ['Python', 'Machine Learning', 'Data Analysis'].includes(s.name));
    } else {
      skills = store.skills.slice(0, 4);
    }
  }

  // Portfolio
  const portfolio = store.portfolio_projects.filter(pp => pp.freelancer_id === user.id);

  // Reviews
  const reviews = store.reviews
    .filter(r => r.reviewee_id === user.id)
    .map(r => {
      const reviewer = store.users.find(u => u.id === r.reviewer_id) || {};
      return {
        ...r,
        reviewer_name: reviewer.full_name || 'Verified Client',
        reviewer_avatar: reviewer.avatar_url
      };
    });

  return {
    ...profile,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      avatar_url: user.avatar_url,
      phone: user.phone,
      is_verified: user.is_verified,
      created_at: user.created_at
    },
    skills,
    portfolio,
    reviews
  };
}

// 1. GET ALL FREELANCERS (Search & Filter)
async function getFreelancers(req, res) {
  try {
    const { search, skill, experience_level, min_rating, sort = 'rating', page = 1, limit = 12 } = req.query;
    const store = db.getStore();

    let freelancers = store.freelancer_profiles.map(fp => enrichFreelancer(fp, store));

    // Exclude suspended users
    freelancers = freelancers.filter(f => f.user && f.user.status !== 'suspended');

    // Search keyword
    if (search && search.trim()) {
      const q = search.toLowerCase();
      freelancers = freelancers.filter(f => 
        (f.user.full_name && f.user.full_name.toLowerCase().includes(q)) ||
        (f.headline && f.headline.toLowerCase().includes(q)) ||
        (f.about_me && f.about_me.toLowerCase().includes(q)) ||
        (f.college && f.college.toLowerCase().includes(q))
      );
    }

    // Filter by skill
    if (skill) {
      freelancers = freelancers.filter(f => 
        f.skills.some(s => s.name.toLowerCase() === skill.toLowerCase() || s.id === skill)
      );
    }

    // Filter by experience level
    if (experience_level && experience_level !== 'all') {
      freelancers = freelancers.filter(f => f.experience_level === experience_level);
    }

    // Filter by rating
    if (min_rating) {
      freelancers = freelancers.filter(f => parseFloat(f.average_rating) >= parseFloat(min_rating));
    }

    // Sort
    if (sort === 'rate-low') {
      freelancers.sort((a, b) => parseFloat(a.hourly_rate) - parseFloat(b.hourly_rate));
    } else if (sort === 'projects') {
      freelancers.sort((a, b) => (b.completed_projects_count || 0) - (a.completed_projects_count || 0));
    } else {
      // Default: highest rated
      freelancers.sort((a, b) => parseFloat(b.average_rating || 0) - parseFloat(a.average_rating || 0));
    }

    const total = freelancers.length;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 12;
    const paginated = freelancers.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      freelancers: paginated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. GET TOP-RATED FREELANCERS (For Landing Page)
async function getTopRatedFreelancers(req, res) {
  try {
    const store = db.getStore();
    const top = store.freelancer_profiles
      .map(fp => enrichFreelancer(fp, store))
      .sort((a, b) => parseFloat(b.average_rating) - parseFloat(a.average_rating))
      .slice(0, 4);

    res.json({ success: true, freelancers: top });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. GET FREELANCER BY USER ID OR PROFILE ID
async function getFreelancerById(req, res) {
  try {
    const store = db.getStore();
    const profile = store.freelancer_profiles.find(fp => fp.id === req.params.id || fp.user_id === req.params.id);

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Freelancer profile not found' });
    }

    res.json({
      success: true,
      freelancer: enrichFreelancer(profile, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. UPDATE FREELANCER PROFILE
async function updateProfile(req, res) {
  try {
    const store = db.getStore();
    let profile = store.freelancer_profiles.find(fp => fp.user_id === req.user.id);

    if (!profile) {
      profile = {
        id: 'fp-' + Date.now(),
        user_id: req.user.id,
        created_at: new Date().toISOString()
      };
      store.freelancer_profiles.push(profile);
    }

    const {
      headline,
      about_me,
      college,
      degree,
      graduation_year,
      hourly_rate,
      experience_level,
      resume_url,
      github_url,
      linkedin_url,
      website_url,
      languages,
      skills = []
    } = req.body;

    if (headline !== undefined) profile.headline = headline;
    if (about_me !== undefined) profile.about_me = about_me;
    if (college !== undefined) profile.college = college;
    if (degree !== undefined) profile.degree = degree;
    if (graduation_year !== undefined) profile.graduation_year = parseInt(graduation_year);
    if (hourly_rate !== undefined) profile.hourly_rate = parseFloat(hourly_rate);
    if (experience_level !== undefined) profile.experience_level = experience_level;
    if (resume_url !== undefined) profile.resume_url = resume_url;
    if (github_url !== undefined) profile.github_url = github_url;
    if (linkedin_url !== undefined) profile.linkedin_url = linkedin_url;
    if (website_url !== undefined) profile.website_url = website_url;
    if (languages !== undefined) profile.languages = languages;

    // Update skills
    if (Array.isArray(skills)) {
      store.freelancer_skills = store.freelancer_skills.filter(fs => fs.freelancer_id !== profile.id);
      skills.forEach(sk => {
        let skillId = typeof sk === 'object' ? sk.id : sk;
        store.freelancer_skills.push({
          id: 'fs-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          freelancer_id: profile.id,
          skill_id: skillId,
          proficiency_level: 'intermediate'
        });
      });
    }

    // Recalculate profile completion
    let completion = 30;
    if (profile.headline) completion += 15;
    if (profile.about_me) completion += 20;
    if (profile.college) completion += 15;
    if (profile.github_url || profile.linkedin_url) completion += 10;
    if (profile.resume_url) completion += 10;
    profile.profile_completion_percentage = Math.min(100, completion);
    profile.updated_at = new Date().toISOString();

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      freelancer: enrichFreelancer(profile, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 5. UPLOAD AVATAR
async function uploadAvatar(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const store = db.getStore();
    const user = store.users.find(u => u.id === req.user.id);
    if (user) {
      user.avatar_url = `/uploads/${req.file.filename}`;
      db.saveLocalStore();
    }

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      avatar_url: `/uploads/${req.file.filename}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 6. UPLOAD RESUME
async function uploadResume(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const store = db.getStore();
    const profile = store.freelancer_profiles.find(fp => fp.user_id === req.user.id);
    if (profile) {
      profile.resume_url = `/uploads/${req.file.filename}`;
      db.saveLocalStore();
    }

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      resume_url: `/uploads/${req.file.filename}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getFreelancers,
  getTopRatedFreelancers,
  getFreelancerById,
  updateProfile,
  uploadAvatar,
  uploadResume
};
