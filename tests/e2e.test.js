const path = require('path');
const fs = require('fs');
const axios = require(path.resolve(__dirname, '../server/node_modules/axios'));

process.env.NODE_ENV = 'test';
const { app } = require('../server/src/server');
const db = require('../server/src/config/db');
const { setTestMailHook } = require('../server/src/utils/authUtils');

let serverInstance = null;
let BASE_URL = '';

// Minimal browser-like cookie jar + CSRF client helper
function createSessionClient() {
  const cookies = {};

  const client = axios.create({
    validateStatus: () => true
  });

  client.interceptors.request.use((config) => {
    const cookieStr = Object.entries(cookies)
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join('; ');
    if (cookieStr) {
      config.headers.Cookie = cookieStr;
    }
    const method = (config.method || 'get').toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && cookies.unigigs_csrf_token) {
      config.headers['X-CSRF-Token'] = cookies.unigigs_csrf_token;
    }
    return config;
  });

  client.interceptors.response.use((response) => {
    const setCookies = response.headers['set-cookie'];
    if (Array.isArray(setCookies)) {
      setCookies.forEach((raw) => {
        const [pair] = raw.split(';');
        const eqIdx = pair.indexOf('=');
        if (eqIdx > 0) {
          const name = pair.slice(0, eqIdx).trim();
          const val = decodeURIComponent(pair.slice(eqIdx + 1).trim());
          if (!val || raw.includes('Max-Age=0') || raw.includes('Expires=Thu, 01 Jan 1970')) {
            delete cookies[name];
          } else {
            cookies[name] = val;
          }
        }
      });
    }
    return response;
  });

  client.getCookie = (name) => cookies[name];
  client.setCookieRaw = (name, val) => { cookies[name] = val; };
  return client;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runTests() {
  console.log('🧪 Starting End-to-End & Authentication Security Test Suite...');

  // Snapshot store file so automated test run leaves disk store clean
  const storePath = path.resolve(__dirname, '../database/unigigs_dev_store.json');
  const originalStoreBackup = fs.existsSync(storePath) ? fs.readFileSync(storePath, 'utf8') : null;

  const sentEmails = [];
  setTestMailHook(async (mail) => {
    sentEmails.push(mail);
  });

  try {
    await db.initDb();

    await new Promise((resolve) => {
      serverInstance = app.listen(0, '127.0.0.1', () => {
        const port = serverInstance.address().port;
        BASE_URL = `http://127.0.0.1:${port}/api`;
        console.log(`📡 In-process test server active on ${BASE_URL}`);
        resolve();
      });
    });

    const anonClient = createSessionClient();
    const freeClient = createSessionClient();
    const clientApi = createSessionClient();
    const adminApi = createSessionClient();

    // 1. Health check
    console.log('1️⃣ Testing /api/health...');
    const health = await anonClient.get(`${BASE_URL}/health`);
    assert(health.status === 200 && health.data.status === 'online', 'Health check failed');
    console.log('   ✅ Health check passed:', health.data.status, health.data.appName);

    // 2. Categories & Skills
    console.log('2️⃣ Testing /api/categories & /api/skills...');
    const cats = await anonClient.get(`${BASE_URL}/categories`);
    const skills = await anonClient.get(`${BASE_URL}/skills`);
    assert(cats.status === 200 && cats.data.categories.length === 18, 'Expected 18 categories');
    assert(skills.status === 200 && skills.data.skills.length >= 25, 'Expected skills');
    console.log(`   ✅ Categories (${cats.data.categories.length}) & Skills (${skills.data.skills.length}) verified`);

    // 3. Register Freelancer, Client, Duplicate, Admin Block, Email Verification & Expiry
    console.log('3️⃣ Testing Complete Registration, Verification & Expiry Flow...');
    const newFreeEmail = `test.free.${Date.now()}@campus.edu`;
    const newClientEmail = `test.client.${Date.now()}@company.com`;

    // 3a. Register new Freelancer
    const regFree = await anonClient.post(`${BASE_URL}/auth/register`, {
      full_name: 'Test Student',
      email: newFreeEmail,
      password: 'StrongPass123',
      confirm_password: 'StrongPass123',
      role: 'freelancer',
      terms_accepted: true,
      college: 'MIT',
      skills: ['React.js', 'Python']
    });
    assert(regFree.status === 201 && regFree.data.success, `Freelancer register failed: ${regFree.data.message}`);
    assert(!regFree.data.token && !regFree.data.devVerificationToken, 'API response must NOT expose tokens or secrets');
    assert(sentEmails.length === 1, 'Verification email should be dispatched');

    // 3b. Register new Client
    const regClient = await anonClient.post(`${BASE_URL}/auth/register`, {
      full_name: 'Test Client',
      email: newClientEmail,
      password: 'StrongPass123',
      confirm_password: 'StrongPass123',
      role: 'client',
      terms_accepted: true,
      company_name: 'Acme Studio'
    });
    assert(regClient.status === 201 && regClient.data.success, 'Client register failed');

    // 3c. Duplicate email registration rejected (409)
    const dupReg = await anonClient.post(`${BASE_URL}/auth/register`, {
      full_name: 'Duplicate User',
      email: newFreeEmail,
      password: 'StrongPass123',
      confirm_password: 'StrongPass123',
      role: 'freelancer',
      terms_accepted: true
    });
    assert(dupReg.status === 409, `Duplicate registration returned ${dupReg.status} instead of 409`);

    // 3d. Admin public registration blocked (403)
    const adminReg = await anonClient.post(`${BASE_URL}/auth/register`, {
      full_name: 'Hacker Admin',
      email: 'hacker@unigigs.com',
      password: 'StrongPass123',
      confirm_password: 'StrongPass123',
      role: 'admin',
      terms_accepted: true
    });
    assert(adminReg.status === 403, 'Admin registration should be 403');

    // 3e. Unverified account login blocked (403 EMAIL_NOT_VERIFIED)
    const unverifiedLogin = await anonClient.post(`${BASE_URL}/auth/login`, {
      email: newFreeEmail,
      password: 'StrongPass123'
    });
    assert(unverifiedLogin.status === 403 && unverifiedLogin.data.code === 'EMAIL_NOT_VERIFIED', 'Unverified login must return 403 EMAIL_NOT_VERIFIED');

    // 3f. Expired verification token rejected
    const firstMail = sentEmails[0];
    const verifyTokenMatch = firstMail.actionUrl.match(/token=([^&]+)/);
    assert(verifyTokenMatch, 'Verification link missing token');
    const rawVerifyToken = verifyTokenMatch[1];

    // Simulate expiry on the token record in store
    const store = db.getStore();
    const { hashToken } = require('../server/src/utils/authUtils');
    const evtRec = store.email_verification_tokens.find(t => t.token_hash === hashToken(rawVerifyToken));
    assert(evtRec, 'Hashed verification token must exist in DB');
    evtRec.expires_at = new Date(Date.now() - 60000).toISOString();

    const expiredVerify = await anonClient.post(`${BASE_URL}/auth/verify-email`, { token: rawVerifyToken });
    assert(expiredVerify.status === 400 && expiredVerify.data.code === 'TOKEN_EXPIRED', 'Expired verification token should fail');

    // 3g. Resend verification & verify successfully
    const resendRes = await anonClient.post(`${BASE_URL}/auth/resend-verification`, { email: newFreeEmail });
    assert(resendRes.status === 200 && resendRes.data.success, 'Resend verification failed');
    const newMail = sentEmails[sentEmails.length - 1];
    const newVerifyToken = newMail.actionUrl.match(/token=([^&]+)/)[1];

    const verifyOk = await anonClient.post(`${BASE_URL}/auth/verify-email`, { token: newVerifyToken });
    assert(verifyOk.status === 200 && verifyOk.data.user.is_verified === true, 'Email verification failed');

    // Reuse of verification token rejected
    const reuseVerify = await anonClient.post(`${BASE_URL}/auth/verify-email`, { token: newVerifyToken });
    assert(reuseVerify.status === 400, 'Verification token reuse must fail');
    console.log('   ✅ Registration, duplicate block, expiry, resend, and single-use verification passed');

    // 4. Invalid Credentials, Forgot/Reset Password & Token Reuse Rejection
    console.log('4️⃣ Testing Login Errors, Password Recovery & Session Invalidation...');
    const badLogin = await anonClient.post(`${BASE_URL}/auth/login`, {
      email: newFreeEmail,
      password: 'WrongPassword123'
    });
    assert(badLogin.status === 401, 'Wrong password must return 401');

    const forgotRes = await anonClient.post(`${BASE_URL}/auth/forgot-password`, { email: newFreeEmail });
    assert(forgotRes.status === 200 && !forgotRes.data.demoResetToken, 'Forgot password must not leak token in JSON');
    const resetMail = sentEmails[sentEmails.length - 1];
    const resetToken = resetMail.actionUrl.match(/token=([^&]+)/)[1];

    const resetOk = await anonClient.post(`${BASE_URL}/auth/reset-password`, {
      token: resetToken,
      new_password: 'NewStrongPass456',
      confirm_password: 'NewStrongPass456'
    });
    assert(resetOk.status === 200 && resetOk.data.success, 'Password reset failed');

    // Reuse reset token rejected
    const reuseReset = await anonClient.post(`${BASE_URL}/auth/reset-password`, {
      token: resetToken,
      new_password: 'AnotherPass789',
      confirm_password: 'AnotherPass789'
    });
    assert(reuseReset.status === 400, 'Reused reset token must fail');

    // Login with new password succeeds & sets HttpOnly cookies + CSRF cookie
    const newLoginOk = await anonClient.post(`${BASE_URL}/auth/login`, {
      email: newFreeEmail,
      password: 'NewStrongPass456',
      remember_me: true
    });
    assert(newLoginOk.status === 200 && newLoginOk.data.user.email === newFreeEmail, 'Login with reset password failed');
    assert(Boolean(anonClient.getCookie('unigigs_access_token')), 'HttpOnly access cookie must be set');
    assert(Boolean(anonClient.getCookie('unigigs_csrf_token')), 'CSRF cookie must be set');

    // Refresh token rotation & /auth/me session check
    const meBeforeRefresh = await anonClient.get(`${BASE_URL}/auth/me`);
    assert(meBeforeRefresh.status === 200 && meBeforeRefresh.data.user.email === newFreeEmail, '/auth/me failed');
    const refreshOk = await anonClient.post(`${BASE_URL}/auth/refresh`);
    assert(refreshOk.status === 200 && refreshOk.data.success, 'Refresh token rotation failed');

    // CSRF rejection test when X-CSRF-Token header omitted on cookie-authenticated POST
    const csrfBlocked = await axios.post(`${BASE_URL}/projects`, { title: 'CSRF Test' }, {
      headers: { Cookie: `unigigs_access_token=${anonClient.getCookie('unigigs_access_token')}` },
      validateStatus: () => true
    });
    assert(csrfBlocked.status === 403 && csrfBlocked.data.code === 'CSRF_VALIDATION_FAILED', 'CSRF check must reject missing X-CSRF-Token');

    // Logout revokes session and clears cookies
    const logoutOk = await anonClient.post(`${BASE_URL}/auth/logout`);
    assert(logoutOk.status === 200, 'Logout failed');
    const meAfterLogout = await anonClient.get(`${BASE_URL}/auth/me`);
    assert(meAfterLogout.status === 401, 'Protected endpoint must return 401 after logout');
    console.log('   ✅ Login security, password reset, cookie rotation, CSRF protection & logout passed');

    // 5. Freelancer, Client & Admin Auth + Cross-Role RBAC Isolation
    console.log('5️⃣ Testing Role Isolation & Full Marketplace Workflow via HttpOnly Cookies...');
    const freeLogin = await freeClient.post(`${BASE_URL}/auth/login`, {
      email: newFreeEmail,
      password: 'NewStrongPass456'
    });
    assert(freeLogin.status === 200, 'Verified freelancer login failed');
    const freeUserId = freeLogin.data.user.id;

    // Verify client email from Section 3 registration
    const clientVerifyMail = sentEmails.find(m => m.to === newClientEmail);
    assert(clientVerifyMail, 'Client verification email missing');
    const clientVerifyToken = clientVerifyMail.actionUrl.match(/token=([^&]+)/)[1];
    const clientVerifyRes = await anonClient.post(`${BASE_URL}/auth/verify-email`, { token: clientVerifyToken });
    assert(clientVerifyRes.status === 200, 'Client email verification failed');

    const clientLogin = await clientApi.post(`${BASE_URL}/auth/login`, {
      email: newClientEmail,
      password: 'StrongPass123'
    });
    assert(clientLogin.status === 200, 'Verified client login failed');

    // Public login for admin rejected (403)
    const adminPublicLogin = await anonClient.post(`${BASE_URL}/auth/login`, {
      email: 'admin@unigigs.com',
      password: 'Admin@123'
    });
    assert(adminPublicLogin.status === 403, 'Admin public login must return 403');

    // Restricted admin login succeeds
    const adminLoginOk = await adminApi.post(`${BASE_URL}/auth/admin-login`, {
      email: 'admin@unigigs.com',
      password: 'Admin@123'
    });
    assert(adminLoginOk.status === 200, 'Restricted admin login failed');

    // Cross-role isolation checks
    const freeTriesAdmin = await freeClient.get(`${BASE_URL}/admin/stats`);
    assert(freeTriesAdmin.status === 403, 'Freelancer accessing admin route must be 403');

    const freeTriesPostProject = await freeClient.post(`${BASE_URL}/projects`, { title: 'Unauthorized' });
    assert(freeTriesPostProject.status === 403, 'Freelancer posting project must be 403');

    const clientTriesApply = await clientApi.post(`${BASE_URL}/applications`, { project_id: 'x', cover_letter: 'y', bid_amount: 100, estimated_duration: '1d' });
    assert(clientTriesApply.status === 403, 'Client applying to project must be 403');

    const unauthAdmin = await anonClient.get(`${BASE_URL}/admin/stats`);
    assert(unauthAdmin.status === 401, 'Unauthenticated access to admin route must be 401');

    // Admin stats verified
    const adminStats = await adminApi.get(`${BASE_URL}/admin/stats`);
    assert(adminStats.status === 200, 'Admin stats failed');

    // 6. Client posts a project
    const projectRes = await clientApi.post(`${BASE_URL}/projects`, {
      title: 'Full Stack React & Node University Attendance App',
      description: 'Complete student check-in app with QR scanner and analytics.',
      budget: 450,
      payment_type: 'fixed',
      project_duration: '2 weeks',
      experience_level: 'intermediate',
      skills: ['React.js', 'Node.js', 'Tailwind CSS']
    });
    assert(projectRes.status === 201, 'Project creation failed');
    const newProjectId = projectRes.data.project.id;

    // 7. Freelancer submits proposal + duplicate check
    const aiProposal = await freeClient.post(`${BASE_URL}/ai/generate-proposal`, { project_id: newProjectId });
    assert(aiProposal.status === 200, 'AI proposal generation failed');

    const applyRes = await freeClient.post(`${BASE_URL}/applications`, {
      project_id: newProjectId,
      cover_letter: aiProposal.data.draft,
      bid_amount: 450,
      estimated_duration: '12 days'
    });
    assert(applyRes.status === 201, 'Apply failed');
    const applicationId = applyRes.data.application.id;

    const dupApply = await freeClient.post(`${BASE_URL}/applications`, {
      project_id: newProjectId,
      cover_letter: 'Dup',
      bid_amount: 450,
      estimated_duration: '12 days'
    });
    assert(dupApply.status === 409, 'Duplicate application must be 409');

    // 8. Client hires freelancer & contract flow
    const acceptRes = await clientApi.patch(`${BASE_URL}/applications/${applicationId}/status`, { status: 'Accepted' });
    assert(acceptRes.status === 200, 'Accept failed');
    const contract = acceptRes.data.contract;

    // Cross-user contract/payment security check: freelancer cannot pay client's contract
    const freeTriesPay = await freeClient.post(`${BASE_URL}/payments/simulate-demo-pay`, { contract_id: contract.id });
    assert(freeTriesPay.status === 403, 'Freelancer triggering client payment must be 403');

    const subRes = await freeClient.post(`${BASE_URL}/submissions`, {
      contract_id: contract.id,
      notes: 'Initial production build completed.',
      external_link: 'https://github.com/rahul-unigigs/attendance-app'
    });
    assert(subRes.status === 201, 'Submit work failed');

    const appSub = await clientApi.patch(`${BASE_URL}/submissions/${subRes.data.submission.id}/approve`, { feedback: 'Great!' });
    assert(appSub.status === 200, 'Approve deliverable failed');

    const compCon = await clientApi.patch(`${BASE_URL}/contracts/${contract.id}/complete`, {});
    assert(compCon.status === 200, 'Complete contract failed');

    const revRes = await clientApi.post(`${BASE_URL}/reviews`, {
      contract_id: contract.id,
      reviewee_id: freeUserId,
      rating: 5,
      comment: 'Outstanding work!'
    });
    assert(revRes.status === 201, 'Create review failed');

    const dupRev = await clientApi.post(`${BASE_URL}/reviews`, {
      contract_id: contract.id,
      reviewee_id: freeUserId,
      rating: 5,
      comment: 'Duplicate review'
    });
    assert(dupRev.status === 409, 'Duplicate review must be 409');

    const freeStats = await freeClient.get(`${BASE_URL}/payments/stats`);
    assert(freeStats.status === 200, 'Earnings stats failed');

    console.log('   ✅ Cross-role RBAC, CSRF, and full marketplace E2E flow passed');
    console.log('====================================================');
    console.log('🎉 ALL AUTHENTICATION, SECURITY & MARKETPLACE TESTS PASSED 100%! 🎉');
    console.log('====================================================');

    if (serverInstance) serverInstance.close();
    // Restore original store so test run doesn't pollute persisted store
    if (originalStoreBackup !== null) {
      fs.writeFileSync(storePath, originalStoreBackup, 'utf8');
    }
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed with error:', err.response?.data || err.message);
    if (serverInstance) serverInstance.close();
    if (originalStoreBackup !== null) {
      fs.writeFileSync(storePath, originalStoreBackup, 'utf8');
    }
    process.exit(1);
  }
}

runTests();
