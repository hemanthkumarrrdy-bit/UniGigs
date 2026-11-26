const db = require('../config/db');
const aiService = require('../services/aiService');

// 1. RECOMMEND GIGS FOR FREELANCER
async function recommendGigs(req, res) {
  try {
    const store = db.getStore();
    const freelancerProfile = store.freelancer_profiles.find(fp => fp.user_id === req.user.id) || {};
    
    // Get freelancer skills
    const fSkills = store.freelancer_skills
      .filter(fs => fs.freelancer_id === freelancerProfile.id)
      .map(fs => fs.skill_id);

    freelancerProfile.skills = fSkills;

    const recommended = aiService.recommendGigsForFreelancer(
      freelancerProfile,
      store.projects,
      store.skills,
      store.project_skills
    );

    // Enrich top matches
    const enriched = recommended.slice(0, 6).map(p => {
      const client = store.users.find(u => u.id === p.client_id) || {};
      const category = store.categories.find(c => c.id === p.category_id) || {};
      const skillIds = store.project_skills.filter(ps => ps.project_id === p.id).map(ps => ps.skill_id);
      const skills = store.skills.filter(s => skillIds.includes(s.id));
      return {
        ...p,
        client: {
          full_name: client.full_name,
          avatar_url: client.avatar_url
        },
        category,
        skills
      };
    });

    res.json({
      success: true,
      recommendations: enriched
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. RECOMMEND FREELANCERS FOR A PROJECT
async function recommendFreelancers(req, res) {
  try {
    const { project_id } = req.body;
    const store = db.getStore();
    const project = store.projects.find(p => p.id === project_id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    // Format all freelancers
    const freelancers = store.freelancer_profiles.map(fp => {
      const user = store.users.find(u => u.id === fp.user_id) || {};
      const skillIds = store.freelancer_skills.filter(fs => fs.freelancer_id === fp.id).map(fs => fs.skill_id);
      const skills = store.skills.filter(s => skillIds.includes(s.id));
      return {
        ...fp,
        user: {
          id: user.id,
          full_name: user.full_name,
          avatar_url: user.avatar_url
        },
        skills: skillIds,
        skillObjects: skills
      };
    });

    const matches = aiService.recommendFreelancersForProject(
      project,
      freelancers,
      store.project_skills
    );

    res.json({
      success: true,
      candidates: matches.slice(0, 6)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. GENERATE PROPOSAL ASSISTANT DRAFT
async function generateProposal(req, res) {
  try {
    const { project_id } = req.body;
    const store = db.getStore();
    const project = store.projects.find(p => p.id === project_id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    const fProfile = store.freelancer_profiles.find(fp => fp.user_id === req.user.id) || {};
    const skillIds = store.freelancer_skills.filter(fs => fs.freelancer_id === fProfile.id).map(fs => fs.skill_id);
    const userSkills = store.skills.filter(s => skillIds.includes(s.id)).map(s => s.name);

    const draft = await aiService.generateProposalDraft({
      projectTitle: project.title,
      projectDescription: project.description,
      freelancerHeadline: fProfile.headline || 'Student Developer',
      experienceLevel: fProfile.experience_level || 'beginner',
      userSkills: userSkills.length ? userSkills : ['Web Development', 'Problem Solving']
    });

    res.json({
      success: true,
      draft
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. GENERATE PROJECT DESCRIPTION
async function generateProjectDesc(req, res) {
  try {
    const { title, category, budget, duration, skills = [] } = req.body;

    const description = await aiService.generateProjectDescription({
      title: title || 'Freelance Project',
      category: category || 'Web Development',
      budget,
      duration,
      skills: Array.isArray(skills) ? skills : ['HTML/CSS', 'JavaScript']
    });

    res.json({
      success: true,
      description
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 5. IMPROVE RESUME AND SUMMARY
async function improveResume(req, res) {
  try {
    const store = db.getStore();
    const fProfile = store.freelancer_profiles.find(fp => fp.user_id === req.user.id) || {};

    const improvements = await aiService.improveResumeSummary({
      headline: fProfile.headline,
      aboutMe: fProfile.about_me,
      education: fProfile.college,
      skills: []
    });

    res.json({
      success: true,
      improvements
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 6. PROFILE IMPROVEMENTS
async function getProfileImprovements(req, res) {
  try {
    const store = db.getStore();
    const fProfile = store.freelancer_profiles.find(fp => fp.user_id === req.user.id) || {};

    const evaluation = aiService.evaluateProfileCompletion(fProfile);

    res.json({
      success: true,
      evaluation
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  recommendGigs,
  recommendFreelancers,
  generateProposal,
  generateProjectDesc,
  improveResume,
  getProfileImprovements
};
