const db = require('../config/db');

// Helper to enrich application
function enrichApplication(app, store) {
  const project = store.projects.find(p => p.id === app.project_id) || {};
  const freelancerUser = store.users.find(u => u.id === app.freelancer_id) || {};
  const freelancerProfile = store.freelancer_profiles.find(fp => fp.user_id === app.freelancer_id) || {};

  return {
    ...app,
    project: {
      id: project.id,
      title: project.title,
      budget: project.budget,
      status: project.status,
      client_id: project.client_id
    },
    freelancer: {
      id: freelancerUser.id,
      full_name: freelancerUser.full_name,
      avatar_url: freelancerUser.avatar_url,
      email: freelancerUser.email,
      headline: freelancerProfile.headline,
      college: freelancerProfile.college,
      average_rating: freelancerProfile.average_rating || 5.0,
      completed_projects_count: freelancerProfile.completed_projects_count || 0
    }
  };
}

// 1. SUBMIT APPLICATION (Freelancer)
async function applyForProject(req, res) {
  try {
    const { project_id, cover_letter, bid_amount, estimated_duration } = req.body;

    if (!project_id || !cover_letter || !bid_amount || !estimated_duration) {
      return res.status(400).json({ success: false, message: 'Please provide all proposal details.' });
    }

    const store = db.getStore();
    const project = store.projects.find(p => p.id === project_id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    if (project.status !== 'Open') {
      return res.status(400).json({ success: false, message: 'This project is no longer accepting applications.' });
    }

    // Check duplicate application
    const existing = store.applications.find(
      a => a.project_id === project_id && a.freelancer_id === req.user.id
    );
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already submitted a proposal for this project.' });
    }

    const appId = 'app-' + Date.now();
    const newApplication = {
      id: appId,
      project_id,
      freelancer_id: req.user.id,
      cover_letter,
      bid_amount: parseFloat(bid_amount),
      estimated_duration,
      status: 'Submitted',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    store.applications.push(newApplication);
    project.proposals_count = (project.proposals_count || 0) + 1;

    // Send notification to project owner client
    store.notifications.push({
      id: 'notif-' + Date.now(),
      user_id: project.client_id,
      title: 'New Proposal Received',
      message: `${req.user.full_name} submitted a proposal for "${project.title}".`,
      type: 'application',
      link: `/client/applications`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    db.saveLocalStore();

    res.status(201).json({
      success: true,
      message: 'Proposal submitted successfully!',
      application: enrichApplication(newApplication, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. GET MY APPLICATIONS (Freelancer)
async function getMyApplications(req, res) {
  try {
    const store = db.getStore();
    const apps = store.applications
      .filter(a => a.freelancer_id === req.user.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(a => enrichApplication(a, store));

    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. GET APPLICANTS FOR A PROJECT (Client)
async function getProjectApplications(req, res) {
  try {
    const store = db.getStore();
    const project = store.projects.find(p => p.id === req.params.projectId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    if (project.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view these applications' });
    }

    const apps = store.applications
      .filter(a => a.project_id === req.params.projectId)
      .map(a => enrichApplication(a, store));

    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. GET ALL APPLICATIONS FOR CLIENT'S PROJECTS (Client)
async function getClientApplications(req, res) {
  try {
    const store = db.getStore();
    const clientProjectIds = store.projects
      .filter(p => p.client_id === req.user.id)
      .map(p => p.id);

    const apps = store.applications
      .filter(a => clientProjectIds.includes(a.project_id))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(a => enrichApplication(a, store));

    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 5. UPDATE APPLICATION STATUS (Shortlist, Accept, Reject, Withdraw)
async function updateApplicationStatus(req, res) {
  try {
    const { status } = req.body;
    const store = db.getStore();
    const app = store.applications.find(a => a.id === req.params.id);

    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });

    const project = store.projects.find(p => p.id === app.project_id);

    // Freelancer withdrawing own application
    if (status === 'Withdrawn') {
      if (req.user.role !== 'freelancer' || app.freelancer_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized to withdraw this application' });
      }
      app.status = 'Withdrawn';
      app.updated_at = new Date().toISOString();
      db.saveLocalStore();
      return res.json({ success: true, message: 'Application withdrawn', application: enrichApplication(app, store) });
    }

    // Client actions: Shortlist, Reject, Accept
    const allowedClientStatuses = ['Shortlisted', 'Rejected', 'Accepted'];
    if (!allowedClientStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status update.' });
    }
    if ((req.user.role !== 'client' && req.user.role !== 'admin') || (project.client_id !== req.user.id && req.user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this application' });
    }

    app.status = status;
    app.updated_at = new Date().toISOString();

    // If Accepted: Create contract automatically
    let createdContract = null;
    if (status === 'Accepted') {
      project.status = 'In Progress';

      const contractId = 'cnt-' + Date.now();
      createdContract = {
        id: contractId,
        project_id: project.id,
        application_id: app.id,
        client_id: project.client_id,
        freelancer_id: app.freelancer_id,
        title: project.title,
        agreed_budget: app.bid_amount,
        deadline: project.deadline,
        status: 'In Progress',
        payment_status: 'Funded',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      store.contracts.push(createdContract);

      // Create initial milestone
      store.milestones.push({
        id: 'mls-' + Date.now(),
        contract_id: contractId,
        title: 'Project Milestone 1: Deliverable Completion',
        description: 'Complete project deliverables as specified in proposal.',
        amount: app.bid_amount,
        due_date: project.deadline,
        status: 'In Progress',
        created_at: new Date().toISOString()
      });

      // Update client stats
      const clientProfile = store.client_profiles.find(cp => cp.user_id === project.client_id);
      if (clientProfile) {
        clientProfile.hired_freelancers_count = (clientProfile.hired_freelancers_count || 0) + 1;
      }

      // Start/connect conversation between client and freelancer
      let conv = store.conversations.find(c => c.project_id === project.id);
      if (!conv) {
        conv = {
          id: 'conv-' + Date.now(),
          project_id: project.id,
          last_message: 'Contract started for project: ' + project.title,
          last_message_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        };
        store.conversations.push(conv);
        store.conversation_members.push(
          { id: 'cm-' + Date.now() + '-1', conversation_id: conv.id, user_id: project.client_id, unread_count: 0 },
          { id: 'cm-' + Date.now() + '-2', conversation_id: conv.id, user_id: app.freelancer_id, unread_count: 0 }
        );
      }

      // Notify freelancer
      store.notifications.push({
        id: 'notif-' + Date.now(),
        user_id: app.freelancer_id,
        title: 'Congratulations! You Have Been Hired 🎉',
        message: `Your proposal for "${project.title}" has been accepted. A contract is now active!`,
        type: 'contract',
        link: `/freelancer/contracts/${contractId}`,
        is_read: false,
        created_at: new Date().toISOString()
      });
    } else {
      // Notify freelancer of status update (Shortlisted, Rejected)
      store.notifications.push({
        id: 'notif-' + Date.now(),
        user_id: app.freelancer_id,
        title: `Proposal ${status}`,
        message: `Your proposal for "${project.title}" is now marked as ${status}.`,
        type: 'application',
        link: `/freelancer/applications`,
        is_read: false,
        created_at: new Date().toISOString()
      });
    }

    db.saveLocalStore();

    res.json({
      success: true,
      message: `Application marked as ${status}`,
      application: enrichApplication(app, store),
      contract: createdContract
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  applyForProject,
  getMyApplications,
  getProjectApplications,
  getClientApplications,
  updateApplicationStatus
};
