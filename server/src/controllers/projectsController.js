const db = require('../config/db');

// Helper to enrich project with client info, category, and skills
function enrichProject(project, store) {
  const clientUser = store.users.find(u => u.id === project.client_id) || {};
  const clientProfile = store.client_profiles.find(cp => cp.user_id === project.client_id) || {};
  const category = store.categories.find(c => c.id === project.category_id) || {
    id: project.category_id || 'cat-1',
    name: 'General Gigs',
    slug: 'general'
  };
  
  const skillIds = (store.project_skills || [])
    .filter(ps => ps.project_id === project.id)
    .map(ps => ps.skill_id);
    
  let skills = (store.skills || []).filter(s => skillIds.includes(s.id));
  if (skills.length === 0 && Array.isArray(project.skills)) {
    skills = project.skills.map((s, idx) => ({ id: 'sk-custom-' + idx, name: typeof s === 'string' ? s : (s.name || 'Skill') }));
  }

  const applicationsCount = (store.applications || []).filter(a => a.project_id === project.id).length;

  return {
    ...project,
    category,
    skills,
    client: {
      id: clientUser.id || 'usr-client-1',
      full_name: clientUser.full_name || 'TechNova Ventures',
      avatar_url: clientUser.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      company_name: clientProfile.company_name || clientUser.full_name || 'TechNova Studios',
      company_website: clientProfile.company_website || 'https://technovastudios.com',
      industry: clientProfile.industry || 'Technology & Digital Services',
      total_spent: clientProfile.total_spent || 1500,
      average_rating: clientProfile.average_rating || 5.0,
      posted_projects_count: clientProfile.posted_projects_count || 3
    },
    proposals_count: applicationsCount || project.proposals_count || 0
  };
}

// 1. GET ALL PROJECTS (Search & Filter)
async function getProjects(req, res) {
  try {
    const {
      search,
      category,
      skill,
      experience_level,
      min_budget,
      max_budget,
      duration,
      is_remote,
      status = 'Open',
      sort = 'latest',
      page = 1,
      limit = 12
    } = req.query;

    const store = db.getStore();
    let projects = [...store.projects];

    // Filter by status (unless 'all' or admin)
    if (status && status !== 'all') {
      projects = projects.filter(p => p.status === status);
    }

    // Filter by category slug, id, or name (case-insensitive)
    if (category && category !== 'all') {
      const cleanCat = String(category).trim().toLowerCase();
      const catObj = store.categories.find(c => 
        (c.slug && c.slug.toLowerCase() === cleanCat) || 
        (c.id && c.id.toLowerCase() === cleanCat) ||
        (c.name && c.name.toLowerCase() === cleanCat)
      );
      if (catObj) {
        projects = projects.filter(p => p.category_id === catObj.id);
      } else {
        projects = [];
      }
    }

    // Filter by search keyword
    if (search && search.trim()) {
      const q = search.toLowerCase();
      projects = projects.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q)
      );
    }

    // Filter by experience level
    if (experience_level && experience_level !== 'all') {
      projects = projects.filter(p => p.experience_level === 'all' || p.experience_level === experience_level);
    }

    // Filter by budget range
    if (min_budget) {
      projects = projects.filter(p => parseFloat(p.budget) >= parseFloat(min_budget));
    }
    if (max_budget) {
      projects = projects.filter(p => parseFloat(p.budget) <= parseFloat(max_budget));
    }

    // Filter by remote
    if (is_remote !== undefined && is_remote !== '') {
      projects = projects.filter(p => String(p.is_remote) === String(is_remote));
    }

    // Filter by skill
    if (skill) {
      const targetSkill = store.skills.find(s => s.name.toLowerCase() === skill.toLowerCase() || s.id === skill);
      if (targetSkill) {
        const matchedProjectIds = store.project_skills
          .filter(ps => ps.skill_id === targetSkill.id)
          .map(ps => ps.project_id);
        projects = projects.filter(p => matchedProjectIds.includes(p.id));
      }
    }

    // Sorting
    if (sort === 'budget-high') {
      projects.sort((a, b) => parseFloat(b.budget) - parseFloat(a.budget));
    } else if (sort === 'budget-low') {
      projects.sort((a, b) => parseFloat(a.budget) - parseFloat(b.budget));
    } else if (sort === 'popular') {
      projects.sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
    } else {
      // Default: latest
      projects.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    // Pagination
    const total = projects.length;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 12;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedProjects = projects.slice(startIndex, startIndex + limitNum);

    const enriched = paginatedProjects.map(p => enrichProject(p, store));

    res.json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      projects: enriched
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. GET FEATURED PROJECTS
async function getFeaturedProjects(req, res) {
  try {
    const store = db.getStore();
    const featured = store.projects
      .filter(p => p.featured || p.budget >= 500)
      .slice(0, 6)
      .map(p => enrichProject(p, store));

    res.json({ success: true, projects: featured });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. GET SINGLE PROJECT BY ID
async function getProjectById(req, res) {
  try {
    const store = db.getStore();
    const project = store.projects.find(p => p.id === req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Increment view count
    project.views_count = (project.views_count || 0) + 1;
    db.saveLocalStore();

    res.json({
      success: true,
      project: enrichProject(project, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. GET MY POSTED PROJECTS (Client)
async function getMyProjects(req, res) {
  try {
    const store = db.getStore();
    const myProjects = store.projects
      .filter(p => p.client_id === req.user.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(p => enrichProject(p, store));

    res.json({ success: true, projects: myProjects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 5. CREATE NEW PROJECT (Client)
async function createProject(req, res) {
  try {
    const {
      title,
      category_id,
      description,
      budget,
      payment_type = 'fixed',
      project_duration,
      deadline,
      application_deadline,
      experience_level = 'all',
      work_location = 'Remote',
      is_remote = true,
      freelancers_needed = 1,
      skills = [],
      status = 'Open'
    } = req.body;

    if (!title || !description || !budget || !project_duration) {
      return res.status(400).json({ success: false, message: 'Please provide all required project fields.' });
    }

    const store = db.getStore();
    const projectId = 'proj-' + Date.now();

    const newProject = {
      id: projectId,
      client_id: req.user.id,
      category_id: category_id || 'cat-1',
      title,
      description,
      budget: parseFloat(budget),
      payment_type,
      project_duration,
      deadline: deadline || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
      application_deadline: application_deadline || new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
      experience_level,
      work_location,
      is_remote: Boolean(is_remote),
      freelancers_needed: parseInt(freelancers_needed) || 1,
      status,
      featured: false,
      views_count: 0,
      proposals_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    store.projects.unshift(newProject);

    // Save project skills
    if (Array.isArray(skills)) {
      skills.forEach(sk => {
        let skillId = sk;
        if (typeof sk === 'object' && sk.id) skillId = sk.id;
        // If skill string not yet in skills table, add it
        const existingSkill = store.skills.find(s => s.id === skillId || s.name.toLowerCase() === String(sk).toLowerCase());
        if (existingSkill) {
          skillId = existingSkill.id;
        } else {
          skillId = 'sk-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
          store.skills.push({ id: skillId, name: String(sk), category: 'General' });
        }

        store.project_skills.push({
          id: 'ps-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          project_id: projectId,
          skill_id: skillId
        });
      });
    }

    // Increment client's posted projects count
    const clientProfile = store.client_profiles.find(cp => cp.user_id === req.user.id);
    if (clientProfile) {
      clientProfile.posted_projects_count = (clientProfile.posted_projects_count || 0) + 1;
    }

    db.saveLocalStore();

    res.status(201).json({
      success: true,
      message: 'Project posted successfully!',
      project: enrichProject(newProject, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 6. UPDATE PROJECT
async function updateProject(req, res) {
  try {
    const store = db.getStore();
    const project = store.projects.find(p => p.id === req.params.id);

    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    if (project.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this project' });
    }

    const { title, description, budget, project_duration, status, category_id, skills } = req.body;

    if (title) project.title = title;
    if (description) project.description = description;
    if (budget) project.budget = parseFloat(budget);
    if (project_duration) project.project_duration = project_duration;
    if (status) project.status = status;
    if (category_id) project.category_id = category_id;
    project.updated_at = new Date().toISOString();

    // Update skills if provided
    if (Array.isArray(skills)) {
      store.project_skills = store.project_skills.filter(ps => ps.project_id !== project.id);
      skills.forEach(sk => {
        let skillId = typeof sk === 'object' ? sk.id : sk;
        store.project_skills.push({
          id: 'ps-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          project_id: project.id,
          skill_id: skillId
        });
      });
    }

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Project updated successfully',
      project: enrichProject(project, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 7. DELETE PROJECT
async function deleteProject(req, res) {
  try {
    const store = db.getStore();
    const index = store.projects.findIndex(p => p.id === req.params.id);

    if (index === -1) return res.status(404).json({ success: false, message: 'Project not found' });

    const project = store.projects[index];
    if (project.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this project' });
    }

    store.projects.splice(index, 1);
    store.project_skills = store.project_skills.filter(ps => ps.project_id !== project.id);
    db.saveLocalStore();

    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getProjects,
  getFeaturedProjects,
  getProjectById,
  getMyProjects,
  createProject,
  updateProject,
  deleteProject
};
