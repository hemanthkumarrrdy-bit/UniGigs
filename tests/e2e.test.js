const path = require('path');
const axios = require(path.resolve(__dirname, '../server/node_modules/axios'));
const { app } = require('../server/src/server');
const db = require('../server/src/config/db');

let serverInstance = null;
let BASE_URL = '';

async function runTests() {
  console.log('🧪 Starting End-to-End Test Suite for UniGigs Freelance Marketplace...');

  try {
    await db.initDb();
    
    // Bind test server to an ephemeral port in this process
    await new Promise((resolve) => {
      serverInstance = app.listen(0, '127.0.0.1', () => {
        const port = serverInstance.address().port;
        BASE_URL = `http://127.0.0.1:${port}/api`;
        console.log(`📡 In-process test server active on ${BASE_URL}`);
        resolve();
      });
    });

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
    const freeRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'freelancer@unigigs.com',
      password: 'Password@123'
    });
    const freeToken = freeRes.data.token;
    const freeUserId = freeRes.data.user.id;
    console.log('   ✅ Freelancer authenticated:', freeRes.data.user.full_name);

    // 4. Login / Register as Client
    console.log('4️⃣ Testing Client Auth...');
    const clientRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'client@unigigs.com',
      password: 'Password@123'
    });
    const clientToken = clientRes.data.token;
    console.log('   ✅ Client authenticated:', clientRes.data.user.full_name);

    // 5. Test Admin Isolation & Security Audit
    console.log('5️⃣ Testing Admin Security Isolation & Restricted Portal...');
    // A: Public registration with role=admin must be blocked with 403
    try {
      await axios.post(`${BASE_URL}/auth/register`, {
        full_name: 'Hacker Admin',
        email: 'hacker@unigigs.com',
        password: 'Password@123',
        role: 'admin'
      });
      throw new Error('Admin registration was unexpectedly allowed!');
    } catch (err) {
      if (err.response?.status === 403) {
        console.log('   ✅ Self-registration as administrator correctly blocked (403 Forbidden)');
      } else {
        throw err;
      }
    }

    // B: Public login with admin account must be rejected with 403
    try {
      await axios.post(`${BASE_URL}/auth/login`, {
        email: 'admin@unigigs.com',
        password: 'Admin@123'
      });
      throw new Error('Admin public login was unexpectedly allowed!');
    } catch (err) {
      if (err.response?.status === 403) {
        console.log('   ✅ Public login for administrator correctly blocked (403 Forbidden - redirected to admin portal)');
      } else {
        throw err;
      }
    }

    // C: Authenticate via restricted /api/auth/admin-login
    const adminRes = await axios.post(`${BASE_URL}/auth/admin-login`, {
      email: 'admin@unigigs.com',
      password: 'Admin@123'
    });
    const adminToken = adminRes.data.token;
    console.log('   ✅ Restricted Admin login succeeded for authorized administrator');

    // D: Verify admin dashboard stats access
    const adminStats = await axios.get(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log(`   ✅ Admin stats verified: Total users: ${adminStats.data.stats.totalUsers}, Gross Revenue: $${adminStats.data.stats.totalGrossRevenue}`);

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

    // Duplicate Application Check:
    try {
      await axios.post(
        `${BASE_URL}/applications`,
        {
          project_id: newProjectId,
          cover_letter: 'Duplicate attempt',
          bid_amount: 450,
          estimated_duration: '12 days'
        },
        { headers: { Authorization: `Bearer ${freeToken}` } }
      );
      throw new Error('Duplicate application unexpectedly succeeded');
    } catch (dupErr) {
      if (dupErr.response?.status === 409) {
        console.log('   ✅ Duplicate application prevented with 409 Conflict');
      } else {
        throw dupErr;
      }
    }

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
    await axios.patch(
      `${BASE_URL}/submissions/${submissionId}/approve`,
      { feedback: 'Excellent work! Everything looks great.' },
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    console.log('   ✅ Deliverable approved successfully');

    // 12. Client marks project completed & releases escrow payment
    console.log('1️⃣2️⃣ Client completes contract & releases escrow payment...');
    await axios.patch(
      `${BASE_URL}/contracts/${contract.id}/complete`,
      {},
      { headers: { Authorization: `Bearer ${clientToken}` } }
    );
    console.log('   ✅ Contract marked Completed & payment transferred to freelancer');

    // 13. Client reviews freelancer
    console.log('1️⃣3️⃣ Client reviews freelancer with 5 stars...');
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

    // Duplicate Review Check:
    try {
      await axios.post(
        `${BASE_URL}/reviews`,
        {
          contract_id: contract.id,
          reviewee_id: freeUserId,
          rating: 5,
          comment: 'Duplicate review'
        },
        { headers: { Authorization: `Bearer ${clientToken}` } }
      );
      throw new Error('Duplicate review unexpectedly succeeded');
    } catch (dupRevErr) {
      if (dupRevErr.response?.status === 409) {
        console.log('   ✅ Duplicate review prevented with 409 Conflict');
      } else {
        throw dupRevErr;
      }
    }

    // 14. Freelancer earnings stats
    console.log('1️⃣4️⃣ Verifying Freelancer earnings update...');
    const freeStats = await axios.get(`${BASE_URL}/payments/stats`, {
      headers: { Authorization: `Bearer ${freeToken}` }
    });
    console.log('   ✅ Freelancer updated earnings:', freeStats.data.stats);

    console.log('====================================================');
    console.log('🎉 ALL 14 END-TO-END WORKFLOW TESTS PASSED 100%! 🎉');
    console.log('====================================================');

    if (serverInstance) serverInstance.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed with error:', err.response?.data || err.message);
    if (serverInstance) serverInstance.close();
    process.exit(1);
  }
}

runTests();
