# UniGigs - Student-Friendly Freelance Marketplace

> **"Your Skills. Your Opportunities. Your Earnings."**

UniGigs is a modern, responsive, full-stack freelance marketplace connecting university students, emerging professionals, and independent freelancers with clients and businesses needing affordable, high-quality digital and professional services.

---

## 🌟 Key Features

### 🎓 1. For Freelancers / Students
- **College Verified Profiles:** Showcase university, degree, graduation year, hourly rate, bio, and verified badges.
- **Interactive Portfolio:** Add, edit, and showcase coursework projects with screenshots, tags, and demo links.
- **Intelligent Gig Discovery:** Search with multi-dimensional filters (Category, Skills, Budget range, Duration, Experience level, Remote).
- **AI Proposal Assistant:** Draft compelling, tailored proposals using our built-in AI assistant.
- **Contract & Milestone Tracking:** Track assigned projects, deliverable submissions with attachments, and milestone status.
- **Earnings & Escrow:** Real-time earnings ledger with 95% student payout rate (5% platform fee) and bank payout simulation.
- **Client Reviews & Ratings:** 5-star ratings and verified client testimonials.

### 💼 2. For Clients / Businesses
- **Business Profile:** Setup company details, industry domain, website, and team size.
- **AI Project Description Generator:** Generate well-structured project specs and deliverables in one click.
- **Project Posting & Management:** Draft, publish, edit, close, or delete project listings.
- **Proposal Review & Candidate Shortlisting:** Inspect portfolios, compare bids, and shortlist talent.
- **1-Click Hiring & Escrow Lifecycle:** Accepting a proposal automatically generates a legally tracked project contract held in escrow.
- **Deliverable Review & Approval:** Inspect submitted code/design files, approve work, or request revisions with custom feedback.
- **Payment Release:** Releasing completed milestones transfers funds from escrow to the student freelancer.

### 🛡️ 3. For Platform Administrators
- **Executive Analytics:** User registration growth, gross transaction volume, active contracts, and commission revenue via Recharts.
- **User Management:** Filter by role/status, toggle student verification badges, or suspend accounts.
- **Project Moderation:** Remove inappropriate or spam listings.
- **Contract Dispute Resolution:** Manage contested milestones and log dispute arbitration resolutions.
- **Platform Settings:** Dynamically configure platform commission fees, minimum project budget thresholds, and AI flags.

### ⚡ 4. Real-Time Communication & Notifications
- **Socket.IO Chat:** Instant real-time messaging between client and freelancer with typing indicators and read receipts.
- **Live Notifications:** Alerts for proposals, milestone approvals, payment releases, and messages.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, JavaScript, Tailwind CSS, React Router v6, Axios, Recharts, Lucide Icons |
| **Backend** | Node.js, Express.js, REST API Architecture, JWT, bcryptjs, Socket.IO |
| **Database** | PostgreSQL (Relational schema with 33 normalized tables, foreign keys, constraints, and indexes) + Embedded local relational fallback engine |
| **Integrations** | Razorpay Test Mode, Multer file storage, Nodemailer, AI Recommendations with rule-based fallback |

---

## 📁 Project Folder Structure

```
unigigs/
├── client/                      # React Frontend Application
│   ├── public/                  # Public static assets
│   ├── src/
│   │   ├── assets/              # Static media
│   │   ├── components/          # Reusable UI (Navbar, Footer, Sidebar, Cards)
│   │   ├── context/             # AuthContext, ThemeContext, SocketContext
│   │   ├── layouts/             # MainLayout, DashboardLayout
│   │   ├── pages/               # Landing, Explore, Gigs, Freelancers, Dashboards
│   │   ├── services/            # Axios API instance with interceptors
│   │   ├── styles/              # Global styling & Tailwind rules
│   │   ├── App.jsx              # Application router & route guards
│   │   └── main.jsx             # Entry point
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                      # Node.js & Express REST Backend
│   ├── src/
│   │   ├── config/              # Database pool (db.js), seeds, migration
│   │   ├── controllers/         # Modular route controllers
│   │   ├── middleware/          # JWT auth, error handler, file upload
│   │   ├── routes/              # Express API routers
│   │   ├── services/            # AI service, payment service
│   │   ├── sockets/             # Socket.IO event handler
│   │   └── server.js            # Express server initialization
│   ├── package.json
│   └── .env
├── database/                    # Relational Database Scripts
│   ├── migrations/              # 001_create_tables.sql (33 tables)
│   └── seeds/                   # Seed files
├── docs/                        # API & Architecture documentation
│   └── API_DOCUMENTATION.md
├── uploads/                     # Uploaded avatars, resumes & deliverables
├── .env.example
├── package.json
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18 or higher recommended)
- npm or pnpm
- (Optional) PostgreSQL running locally on port 5432 or cloud URL (e.g. Supabase, Neon)

### 2. Environment Configuration
Copy `.env.example` into `server/.env`:
```bash
cp .env.example server/.env
```
Default values work out of the box in development mode!

### 3. Database Setup & Seeding
UniGigs supports both live PostgreSQL and an embedded local relational data store.

To seed the initial dataset (pre-configured categories, skills, sample student freelancers, clients, and projects):
```bash
npm run seed
```
Or directly in server folder:
```bash
cd server
node src/config/seed.js
```

### 4. Running Backend Server
```bash
cd server
npm start
```
Server runs at `http://localhost:5000` with health check at `http://localhost:5000/api/health`.

### 5. Running Frontend Client
```bash
cd client
npm run dev
```
Client runs at `http://localhost:5173`.

---

## 🔑 Demo Test Accounts

The platform includes 1-click quick login buttons on the `/login` page:

| Role | Email | Password | Access / Portal |
|---|---|---|---|
| **Student Freelancer** | `freelancer@unigigs.com` | `Password@123` | `/freelancer/dashboard` |
| **Client / Business** | `client@unigigs.com` | `Password@123` | `/client/dashboard` |
| **Administrator** | `admin@unigigs.com` | `Admin@123` | `/admin/dashboard` |

You can also register brand new student or client accounts anytime via `/register`.

---

## 💳 Razorpay Test Mode & Escrow Lifecycle

1. When a client hires a candidate on an application, a project contract is funded in test escrow.
2. The client can simulate instant test payments using the **"Simulate Razorpay Test Pay"** action in `/client/payments`.
3. When the freelancer delivers the work deliverable and the client clicks **"Approve Project & Release Escrow Payment"**, funds are credited directly to the freelancer's earnings ledger.

---

## 🧠 AI Features & Graceful Fallback

UniGigs features intelligent AI utilities:
- **AI Gig Recommendations:** Automatically scores projects based on skill match percentage, student experience, and recency.
- **AI Proposal Assistant:** Generates custom proposal drafts tailored to the project requirements.
- **AI Project Description Generator:** Generates comprehensive project specifications with deliverables for clients.
- **AI Resume Optimizer:** Suggests impactful headlines and summaries for student profiles.

When external LLM API keys (`GEMINI_API_KEY` or `OPENAI_API_KEY`) are not provided, UniGigs seamlessly runs an algorithmic rule-based fallback without breaking any workflow.

---

## 📄 License
MIT License. Built for university talent and modern businesses.
