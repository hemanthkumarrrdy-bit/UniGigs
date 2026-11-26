const db = require('./db');
const { getSeedData } = require('./seedData');
const fs = require('fs');
const path = require('path');

async function seed() {
  console.log('🌱 Starting UniGigs database seeding...');
  await db.initDb();
  const seedData = await getSeedData();

  if (db.isUsingPg()) {
    console.log('⚡ Populating PostgreSQL database tables...');
    // Execute DDL migration first
    const migrationSql = fs.readFileSync(path.resolve(__dirname, '../../../database/migrations/001_create_tables.sql'), 'utf8');
    await db.query(migrationSql);

    // Insert categories
    for (const cat of seedData.categories) {
      await db.query(
        'INSERT INTO categories (id, name, slug, description, icon) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING',
        [cat.id, cat.name, cat.slug, cat.description, cat.icon]
      );
    }

    // Insert skills
    for (const sk of seedData.skills) {
      await db.query(
        'INSERT INTO skills (id, name, category) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING',
        [sk.id, sk.name, sk.category]
      );
    }

    // Insert users
    for (const usr of seedData.users) {
      await db.query(
        'INSERT INTO users (id, full_name, email, password_hash, phone, role, avatar_url, is_verified, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (id) DO NOTHING',
        [usr.id, usr.full_name, usr.email, usr.password_hash, usr.phone, usr.role, usr.avatar_url, usr.is_verified, usr.status, usr.created_at]
      );
    }

    // Insert client profiles
    for (const cp of seedData.clientProfiles) {
      await db.query(
        'INSERT INTO client_profiles (id, user_id, company_name, company_website, industry, company_size, about_company, total_spent, posted_projects_count, hired_freelancers_count, average_rating) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (id) DO NOTHING',
        [cp.id, cp.user_id, cp.company_name, cp.company_website, cp.industry, cp.company_size, cp.about_company, cp.total_spent, cp.posted_projects_count, cp.hired_freelancers_count, cp.average_rating]
      );
    }

    // Insert freelancer profiles
    for (const fp of seedData.freelancerProfiles) {
      await db.query(
        'INSERT INTO freelancer_profiles (id, user_id, headline, about_me, college, degree, graduation_year, hourly_rate, experience_level, resume_url, github_url, linkedin_url, website_url, languages, completed_projects_count, total_earnings, average_rating, total_reviews_count, profile_completion_percentage) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) ON CONFLICT (id) DO NOTHING',
        [fp.id, fp.user_id, fp.headline, fp.about_me, fp.college, fp.degree, fp.graduation_year, fp.hourly_rate, fp.experience_level, fp.resume_url, fp.github_url, fp.linkedin_url, fp.website_url, fp.languages, fp.completed_projects_count, fp.total_earnings, fp.average_rating, fp.total_reviews_count, fp.profile_completion_percentage]
      );
    }

    // Insert projects
    for (const p of seedData.projects) {
      await db.query(
        'INSERT INTO projects (id, client_id, category_id, title, description, budget, payment_type, project_duration, deadline, application_deadline, experience_level, work_location, is_remote, freelancers_needed, status, featured, views_count, proposals_count, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) ON CONFLICT (id) DO NOTHING',
        [p.id, p.client_id, p.category_id, p.title, p.description, p.budget, p.payment_type, p.project_duration, p.deadline, p.application_deadline, p.experience_level, p.work_location, p.is_remote, p.freelancers_needed, p.status, p.featured, p.views_count, p.proposals_count, p.created_at]
      );
    }

    // Insert project skills
    for (const ps of seedData.projectSkills) {
      await db.query(
        'INSERT INTO project_skills (id, project_id, skill_id) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING',
        [ps.id, ps.project_id, ps.skill_id]
      );
    }

    // Insert applications
    for (const a of seedData.applications) {
      await db.query(
        'INSERT INTO applications (id, project_id, freelancer_id, cover_letter, bid_amount, estimated_duration, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING',
        [a.id, a.project_id, a.freelancer_id, a.cover_letter, a.bid_amount, a.estimated_duration, a.status, a.created_at]
      );
    }

    // Insert contracts
    for (const c of seedData.contracts) {
      await db.query(
        'INSERT INTO contracts (id, project_id, application_id, client_id, freelancer_id, title, agreed_budget, deadline, status, payment_status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (id) DO NOTHING',
        [c.id, c.project_id, c.application_id, c.client_id, c.freelancer_id, c.title, c.agreed_budget, c.deadline, c.status, c.payment_status, c.created_at]
      );
    }

    // Insert milestones
    for (const m of seedData.milestones) {
      await db.query(
        'INSERT INTO milestones (id, contract_id, title, description, amount, due_date, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING',
        [m.id, m.contract_id, m.title, m.description, m.amount, m.due_date, m.status, m.created_at]
      );
    }

    // Insert submissions
    for (const s of seedData.submissions) {
      await db.query(
        'INSERT INTO submissions (id, contract_id, milestone_id, freelancer_id, notes, attachment_urls, external_link, status, feedback, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (id) DO NOTHING',
        [s.id, s.contract_id, s.milestone_id, s.freelancer_id, s.notes, s.attachment_urls, s.external_link, s.status, s.feedback, s.created_at]
      );
    }

    // Insert payments
    for (const pay of seedData.payments) {
      await db.query(
        'INSERT INTO payments (id, contract_id, client_id, freelancer_id, amount, platform_fee, freelancer_amount, razorpay_order_id, razorpay_payment_id, razorpay_signature, payment_method, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) ON CONFLICT (id) DO NOTHING',
        [pay.id, pay.contract_id, pay.client_id, pay.freelancer_id, pay.amount, pay.platform_fee, pay.freelancer_amount, pay.razorpay_order_id, pay.razorpay_payment_id, pay.razorpay_signature, pay.payment_method, pay.status, pay.created_at]
      );
    }

    // Insert reviews
    for (const r of seedData.reviews) {
      await db.query(
        'INSERT INTO reviews (id, contract_id, reviewer_id, reviewee_id, rating, comment, role_type, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING',
        [r.id, r.contract_id, r.reviewer_id, r.reviewee_id, r.rating, r.comment, r.role_type, r.created_at]
      );
    }

    // Insert conversations
    for (const cv of seedData.conversations) {
      await db.query(
        'INSERT INTO conversations (id, project_id, last_message, last_message_at, created_at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING',
        [cv.id, cv.project_id, cv.last_message, cv.last_message_at, cv.created_at]
      );
    }

    // Insert conversation members
    for (const cm of seedData.conversationMembers) {
      await db.query(
        'INSERT INTO conversation_members (id, conversation_id, user_id, unread_count) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING',
        [cm.id, cm.conversation_id, cm.user_id, cm.unread_count]
      );
    }

    // Insert messages
    for (const msg of seedData.messages) {
      await db.query(
        'INSERT INTO messages (id, conversation_id, sender_id, message, created_at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING',
        [msg.id, msg.conversation_id, msg.sender_id, msg.message, msg.created_at]
      );
    }

    // Insert notifications
    for (const n of seedData.notifications) {
      await db.query(
        'INSERT INTO notifications (id, user_id, title, message, type, link, is_read, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING',
        [n.id, n.user_id, n.title, n.message, n.type, n.link, n.is_read, n.created_at]
      );
    }

    // Insert portfolio projects
    for (const port of seedData.portfolioProjects) {
      await db.query(
        'INSERT INTO portfolio_projects (id, freelancer_id, title, description, image_url, technologies, project_url) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING',
        [port.id, port.freelancer_id, port.title, port.description, port.image_url, port.technologies, port.project_url]
      );
    }

    // Insert platform settings
    for (const ps of seedData.platformSettings) {
      await db.query(
        'INSERT INTO platform_settings (key, value, description) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING',
        [ps.key, ps.value, ps.description]
      );
    }
  } else {
    console.log('⚡ Populating embedded relational data store with comprehensive seed data...');
    const store = db.getStore();
    store.categories = seedData.categories;
    store.skills = seedData.skills;
    store.users = seedData.users;
    store.client_profiles = seedData.clientProfiles;
    store.freelancer_profiles = seedData.freelancerProfiles;
    store.projects = seedData.projects;
    store.project_skills = seedData.projectSkills;
    store.applications = seedData.applications;
    store.contracts = seedData.contracts;
    store.milestones = seedData.milestones;
    store.submissions = seedData.submissions;
    store.payments = seedData.payments;
    store.reviews = seedData.reviews;
    store.conversations = seedData.conversations;
    store.conversation_members = seedData.conversationMembers;
    store.messages = seedData.messages;
    store.notifications = seedData.notifications;
    store.portfolio_projects = seedData.portfolioProjects;
    store.platform_settings = seedData.platformSettings;

    db.saveLocalStore();
  }

  console.log('🎉 Seeding completed successfully!');
}

if (require.main === module) {
  seed().then(() => process.exit(0)).catch(err => {
    console.error('Seeding failed:', err);
    process.exit(1);
  });
}

module.exports = { seed };
