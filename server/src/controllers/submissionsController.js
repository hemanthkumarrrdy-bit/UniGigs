const db = require('../config/db');

// 1. SUBMIT WORK DELIVERABLE (Freelancer)
async function submitWork(req, res) {
  try {
    const { contract_id, milestone_id, notes, attachment_urls, external_link } = req.body;

    if (!contract_id || !notes) {
      return res.status(400).json({ success: false, message: 'Please provide submission notes and details.' });
    }

    const store = db.getStore();
    const contract = store.contracts.find(c => c.id === contract_id);
    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });

    if (contract.freelancer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only the hired freelancer can submit work for this contract' });
    }

    const submissionId = 'sub-' + Date.now();
    const newSubmission = {
      id: submissionId,
      contract_id,
      milestone_id: milestone_id || null,
      freelancer_id: req.user.id,
      notes,
      attachment_urls: attachment_urls || (req.file ? `/uploads/${req.file.filename}` : ''),
      external_link: external_link || '',
      status: 'Submitted',
      feedback: '',
      created_at: new Date().toISOString()
    };

    store.submissions.push(newSubmission);

    // Update milestone status if applicable
    if (milestone_id) {
      const milestone = store.milestones.find(m => m.id === milestone_id);
      if (milestone) milestone.status = 'Submitted';
    }

    // Update contract status
    contract.status = 'Submitted';

    // Notify client
    store.notifications.push({
      id: 'notif-' + Date.now(),
      user_id: contract.client_id,
      title: 'Work Deliverable Submitted',
      message: `${req.user.full_name} submitted deliverables for "${contract.title}". Please review and approve.`,
      type: 'submission',
      link: `/client/contracts/${contract.id}`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    db.saveLocalStore();

    res.status(201).json({
      success: true,
      message: 'Work deliverable submitted for client review!',
      submission: newSubmission
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. APPROVE DELIVERABLE (Client)
async function approveSubmission(req, res) {
  try {
    const store = db.getStore();
    const submission = store.submissions.find(s => s.id === req.params.id);
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

    const contract = store.contracts.find(c => c.id === submission.contract_id);
    if (!contract || (contract.client_id !== req.user.id && req.user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Not authorized to approve this deliverable' });
    }

    submission.status = 'Approved';
    submission.feedback = req.body.feedback || 'Work deliverable approved. Excellent job!';

    // If milestone attached, mark milestone approved
    if (submission.milestone_id) {
      const milestone = store.milestones.find(m => m.id === submission.milestone_id);
      if (milestone) milestone.status = 'Approved';
    }

    // Notify freelancer
    store.notifications.push({
      id: 'notif-' + Date.now(),
      user_id: submission.freelancer_id,
      title: 'Deliverable Approved! 🎉',
      message: `Your deliverable for "${contract.title}" was approved by the client!`,
      type: 'submission',
      link: `/freelancer/contracts/${contract.id}`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Work deliverable approved successfully!',
      submission
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. REQUEST REVISION (Client)
async function requestRevision(req, res) {
  try {
    const { feedback } = req.body;
    if (!feedback) return res.status(400).json({ success: false, message: 'Please provide feedback for the requested revision.' });

    const store = db.getStore();
    const submission = store.submissions.find(s => s.id === req.params.id);
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

    const contract = store.contracts.find(c => c.id === submission.contract_id);
    if (!contract || (contract.client_id !== req.user.id && req.user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    submission.status = 'Revision Requested';
    submission.feedback = feedback;

    if (submission.milestone_id) {
      const milestone = store.milestones.find(m => m.id === submission.milestone_id);
      if (milestone) milestone.status = 'In Progress';
    }

    contract.status = 'In Progress';

    // Notify freelancer
    store.notifications.push({
      id: 'notif-' + Date.now(),
      user_id: submission.freelancer_id,
      title: 'Revision Requested',
      message: `The client requested changes on your deliverable for "${contract.title}": "${feedback.substring(0, 60)}..."`,
      type: 'submission',
      link: `/freelancer/contracts/${contract.id}`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Revision requested with feedback',
      submission
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  submitWork,
  approveSubmission,
  requestRevision
};
