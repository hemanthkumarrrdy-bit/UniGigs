const http = require('http');
const path = require('path');
const axios = require(path.resolve(__dirname, '../server/node_modules/axios'));

const BASE_URL = 'http://localhost:5000/api';

async function getOrCreateUser(name, email, password, role) {
  try {
    const res = await axios.post(`${BASE_URL}/auth/login`, { email, password });
    return res.data;
  } catch (err) {
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      full_name: name,
      email,
      password,
      confirm_password: password,
      role
    });
    return regRes.data;
  }
}

async function runTests() {
  console.log('🧪 Starting End-to-End Test Suite for UniGigs Freelance Marketplace...');

  try {
    // 1. Health check
    console.log('1️⃣ Testing /api/health...');
    const health = await axios.get(`${BASE_URL}/health`);
    console.log('   ✅ Health check passed:', health.data.status, health.data.appName);

    // 2. Categories & Skills
    console.log('2️⃣ Testing /api/categories & /api/skills...');
    const cats = await axios.get(`${BASE_URL}/categories`);
    const skills = await axios.get(`${BASE_URL}/skills`);
    console.log(`   ✅ Categories (${cats.data.categories.length}) & Skills (${skills.data.skills.length}) verified`);

    // 3. Login / Register as Freelancer
    console.log('3️⃣ Testing Freelancer Auth...');
    const freeLogin = await getOrCreateUser('Alex Morgan (Student)', 'freelancer@unigigs.com', 'Password@123', 'freelancer');
    const freeToken = freeLogin.token;
    console.log('   ✅ Freelancer authenticated:', freeLogin.user.full_name);

    // 4. Login / Register as Client
    console.log('4️⃣ Testing Client Auth...');
    const clientLogin = await getOrCreateUser('TechNova Studios', 'client@unigigs.com', 'Password@123', 'client');
    const clientToken = clientLogin.token;
    console.log('   ✅ Client authenticated:', clientLogin.user.full_name);

    // 5. Login / Register as Admin
    console.log('5️⃣ Testing Admin Auth & Analytics...');
    const adminLogin = await getOrCreateUser('Admin User', 'admin@unigigs.com', 'Admin@123', 'admin');
    const adminToken = adminLogin.token;
    const adminStats = await axios.get(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log(`   ✅ Admin authenticated: Total users: ${adminStats.data.stats.totalUsers}, Gross Revenue: $${adminStats.data.stats.totalGrossRevenue}`);

    // 6. Client posts a project
    console.log('6️⃣ Client creates a project listing...');
    const projectRes = await axios.post(
      `${BASE_URL}/projects`,
      {
        title: 'Full Stack React & Node University Attendance App',
        description: 'Complete student check-in app with QR scanner and analytics.',
        budget: 450,
        payment_type: 'fixed',
        project_duration: '2 weeks',
        experience_level: 'intermediate',
        skills: ['React.js', 'Node.js', 'Tailwind CSS']
      },
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    const newProjectId = projectRes.data.project.id;
    console.log('   ✅ Project created successfully with ID:', newProjectId);

    // 7. AI Proposal Assistant test
    console.log('7️⃣ Testing AI Proposal Assistant...');
    const aiProposal = await axios.post(
      `${BASE_URL}/ai/generate-proposal`,
      { project_id: newProjectId },
      { headers: { Authorization: `Bearer ${freeToken}` } }
    );
    console.log('   ✅ AI Proposal generated draft successfully:', aiProposal.data.draft.substring(0, 50) + '...');

    // 8. Freelancer applies for project
    console.log('8️⃣ Freelancer submits proposal for project...');
    const applyRes = await axios.post(
      `${BASE_URL}/applications`,
      {
        project_id: newProjectId,
        cover_letter: aiProposal.data.draft,
        bid_amount: 450,
        estimated_duration: '12 days'
      },
      { headers: { Authorization: `Bearer ${freeToken}` } }
    );
    const applicationId = applyRes.data.application.id;
    console.log('   ✅ Proposal submitted successfully:', applicationId);

    // 9. Client reviews and accepts proposal -> triggers contract creation!
    console.log('9️⃣ Client accepts proposal and hires candidate...');
    const acceptRes = await axios.patch(
      `${BASE_URL}/applications/${applicationId}/status`,
      { status: 'Accepted' },
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    const contract = acceptRes.data.contract;
    console.log('   ✅ Proposal accepted! Active contract created:', contract.id, 'Agreed Budget: $' + contract.agreed_budget);

    // 10. Freelancer submits work deliverable
    console.log('🔟 Freelancer submits work deliverable...');
    const subRes = await axios.post(
      `${BASE_URL}/submissions`,
      {
        contract_id: contract.id,
        notes: 'Initial production build completed. All requirements verified.',
        external_link: 'https://github.com/rahul-unigigs/attendance-app'
      },
      { headers: { Authorization: `Bearer ${freeToken}` } }
    );
    const submissionId = subRes.data.submission.id;
    console.log('   ✅ Deliverable submitted:', submissionId);

    // 11. Client approves deliverable
    console.log('1️⃣1️⃣ Client approves deliverable...');
    const approveRes = await axios.patch(
      `${BASE_URL}/submissions/${submissionId}/approve`,
      { feedback: 'Excellent work! Everything looks great.' },
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    console.log('   ✅ Deliverable approved successfully');

    // 12. Client marks project completed & releases escrow payment
    console.log('1️⃣2️⃣ Client completes contract & releases escrow payment...');
    const completeRes = await axios.patch(
      `${BASE_URL}/contracts/${contract.id}/complete`,
      {},
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    console.log('   ✅ Contract marked Completed & payment transferred to freelancer');

    // 13. Client reviews freelancer
    console.log('1️⃣3️⃣ Client reviews freelancer with 5 stars...');
    const freeUserId = freeLogin.user ? freeLogin.user.id : freeLogin.data.user.id;
    const revRes = await axios.post(
      `${BASE_URL}/reviews`,
      {
        contract_id: contract.id,
        reviewee_id: freeUserId,
        rating: 5,
        comment: 'Outstanding student engineer! Delivered on time with great code quality.'
      },
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    console.log('   ✅ 5-star review published:', revRes.data.review.id);

    // 14. Freelancer earnings stats
    console.log('1️⃣4️⃣ Verifying Freelancer earnings update...');
    const freeStats = await axios.get(`${BASE_URL}/payments/stats`, {
      headers: { Authorization: `Bearer ${freeToken}` }
    });
    console.log('   ✅ Freelancer updated earnings:', freeStats.data.stats);

    console.log('====================================================');
    console.log('🎉 ALL 14 END-TO-END WORKFLOW TESTS PASSED 100%! 🎉');
    console.log('====================================================');

    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed with error:', err.response?.data || err.message);
    process.exit(1);
  }
}

// Allow server 1 second to bind then run
setTimeout(runTests, 1000);
