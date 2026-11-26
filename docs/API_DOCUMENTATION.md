# UniGigs REST API Documentation

Base URL: `http://localhost:5000/api`

---

## 1. Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new freelancer or client | Public |
| `POST` | `/api/auth/login` | Authenticate with email & password | Public |
| `GET` | `/api/auth/me` | Fetch authenticated user details | Bearer Token |
| `POST` | `/api/auth/forgot-password` | Request password reset token | Public |
| `POST` | `/api/auth/reset-password` | Update password with token | Public |

---

## 2. Projects & Gigs (`/api/projects`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/projects` | Query projects with search & multi-filters | Public |
| `GET` | `/api/projects/featured` | Fetch featured homepage projects | Public |
| `GET` | `/api/projects/my-projects` | Client's posted project listings | Client / Admin |
| `GET` | `/api/projects/:id` | Detailed project info with skills & client | Public |
| `POST` | `/api/projects` | Post new project | Client / Admin |
| `PUT` | `/api/projects/:id` | Edit project details | Owner Client / Admin |
| `DELETE` | `/api/projects/:id` | Delete project | Owner Client / Admin |

---

## 3. Freelancer Profiles (`/api/freelancers`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/freelancers` | Search and filter university freelancers | Public |
| `GET` | `/api/freelancers/top-rated` | Fetch top-rated student talent | Public |
| `GET` | `/api/freelancers/:id` | Get full freelancer profile & portfolio | Public |
| `PUT` | `/api/freelancers/profile` | Update profile information | Freelancer |
| `POST` | `/api/freelancers/avatar` | Upload profile photo | Authenticated |
| `POST` | `/api/freelancers/resume` | Upload verified resume (PDF) | Freelancer |

---

## 4. Applications & Proposals (`/api/applications`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/applications` | Apply for project with bid & pitch | Freelancer |
| `GET` | `/api/applications/my-applications` | Track submitted applications | Freelancer |
| `GET` | `/api/applications/client-applications` | View all applicants for client gigs | Client / Admin |
| `GET` | `/api/applications/project/:projectId` | View applicants for specific gig | Client / Admin |
| `PATCH` | `/api/applications/:id/status` | Update status (Shortlisted, Accepted, etc.) | Client / Freelancer |

---

## 5. Contracts & Milestones (`/api/contracts`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/contracts` | List active & completed user contracts | Authenticated |
| `GET` | `/api/contracts/:id` | Get contract details with milestones | Contract Parties |
| `POST` | `/api/contracts/:id/milestones` | Add project milestone | Client / Admin |
| `PATCH` | `/api/contracts/:id/complete` | Complete contract & release escrow | Client / Admin |

---

## 6. Work Submissions (`/api/submissions`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/submissions` | Submit deliverable with files & links | Freelancer |
| `PATCH` | `/api/submissions/:id/approve` | Approve deliverable & milestone | Client / Admin |
| `PATCH` | `/api/submissions/:id/revision` | Request revisions with feedback | Client / Admin |

---

## 7. Payments & Escrow (`/api/payments`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/payments/create-order` | Create Razorpay order | Client |
| `POST` | `/api/payments/verify` | Verify payment signature & fund escrow | Client |
| `POST` | `/api/payments/simulate-demo-pay` | Instant Razorpay Test simulation | Client |
| `GET` | `/api/payments/history` | Financial transaction ledger | Authenticated |
| `GET` | `/api/payments/stats` | Earnings or spending totals & escrow | Authenticated |

---

## 8. Real-Time Chat & Messages (`/api/messages`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/conversations` | List user conversation threads | Authenticated |
| `POST` | `/api/conversations` | Start/find direct conversation | Authenticated |
| `GET` | `/api/conversations/:id/messages` | Message history for conversation | Member |
| `POST` | `/api/conversations/:id/messages` | Send message (also via Socket.IO) | Member |

---

## 9. Reviews (`/api/reviews`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/reviews` | Submit star rating and written review | Contract Member |
| `GET` | `/api/reviews/my-reviews` | Reviews received by logged in user | Authenticated |
| `GET` | `/api/reviews/user/:userId` | Public reviews for any user | Public |

---

## 10. AI-Powered Features (`/api/ai`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/ai/recommend-gigs` | Recommend projects based on skills | Freelancer |
| `POST` | `/api/ai/recommend-freelancers` | Match candidates for project | Client / Admin |
| `POST` | `/api/ai/generate-proposal` | Draft professional pitch with AI | Freelancer |
| `POST` | `/api/ai/generate-project-desc` | Generate project specs with AI | Client / Admin |
| `GET` | `/api/ai/improve-resume` | Headline & bio optimization | Freelancer |
| `GET` | `/api/ai/profile-improvements` | Profile completion recommendations | Freelancer |

---

## 11. Administrator Operations (`/api/admin`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/admin/stats` | Platform analytics & revenue metrics | Admin Only |
| `GET` | `/api/admin/users` | User list with filter & search | Admin Only |
| `PATCH` | `/api/admin/users/:id/status` | Suspend / activate user | Admin Only |
| `PATCH` | `/api/admin/users/:id/verify` | Toggle verified college/client badge | Admin Only |
| `GET` | `/api/admin/projects` | Project moderation list | Admin Only |
| `DELETE` | `/api/admin/projects/:id` | Remove inappropriate project | Admin Only |
| `GET` | `/api/admin/disputes` | List contract disputes | Admin Only |
| `PATCH` | `/api/admin/disputes/:id/resolve` | Resolve dispute & save notes | Admin Only |
| `GET` | `/api/admin/transactions` | Full platform payment audit | Admin Only |
| `GET` | `/api/admin/settings` | Platform fee %, thresholds | Admin Only |
| `PUT` | `/api/admin/settings` | Update platform settings | Admin Only |
