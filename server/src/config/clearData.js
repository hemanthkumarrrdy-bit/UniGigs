const db = require('./db');
const fs = require('fs');
const path = require('path');

async function clearData(mode = 'transactional') {
  console.log(`🧹 Clearing platform data (mode: ${mode})...`);
  await db.initDb();
  const store = db.getStore();

  // Clear all transactional and test activity
  store.projects = [];
  store.project_skills = [];
  store.project_attachments = [];
  store.applications = [];
  store.proposals = [];
  store.invitations = [];
  store.contracts = [];
  store.milestones = [];
  store.submissions = [];
  store.conversations = [];
  store.conversation_members = [];
  store.messages = [];
  store.message_attachments = [];
  store.payments = [];
  store.payment_events = [];
  store.payouts = [];
  store.refunds = [];
  store.disputes = [];
  store.reviews = [];
  store.notifications = [];
  store.saved_projects = [];
  store.reports = [];
  store.verification_documents = [];
  store.audit_logs = [];

  // Reset counters on profiles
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

  if (mode === 'all' || mode === 'everything') {
    store.users = [];
    store.freelancer_profiles = [];
    store.client_profiles = [];
    store.portfolio_projects = [];
    store.portfolio_attachments = [];

    // Clear uploads folder
    const uploadsDir = path.resolve(__dirname, '../../../uploads');
    if (fs.existsSync(uploadsDir)) {
      const files = fs.readdirSync(uploadsDir);
      for (const file of files) {
        try {
          fs.unlinkSync(path.join(uploadsDir, file));
        } catch (e) {}
      }
    }
  }

  db.saveLocalStore();
  console.log('✅ Platform data cleared successfully!');
}

if (require.main === module) {
  const mode = process.argv[2] || 'transactional';
  clearData(mode).then(() => process.exit(0)).catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { clearData };
