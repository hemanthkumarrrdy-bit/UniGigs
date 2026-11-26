const bcrypt = require('bcryptjs');

async function getSeedData() {
  const commonPassword = await bcrypt.hash('Password@123', 10);
  const adminPassword = await bcrypt.hash('Admin@123', 10);

  const categories = [
    { id: 'cat-1', name: 'Web Development', slug: 'web-development', description: 'Full-stack, frontend, backend web applications and websites.', icon: 'Code' },
    { id: 'cat-2', name: 'Mobile App Development', slug: 'mobile-app-development', description: 'iOS, Android, React Native, and Flutter applications.', icon: 'Smartphone' },
    { id: 'cat-3', name: 'UI/UX Design', slug: 'ui-ux-design', description: 'User interface design, Figma wireframes, and prototypes.', icon: 'Layout' },
    { id: 'cat-4', name: 'Graphic Design', slug: 'graphic-design', description: 'Logos, branding, social media assets, and vector illustrations.', icon: 'Palette' },
    { id: 'cat-5', name: 'Data Science & Analytics', slug: 'data-science', description: 'Data visualization, SQL, Python pandas, and analytics dashboards.', icon: 'BarChart2' },
    { id: 'cat-6', name: 'AI & Machine Learning', slug: 'ai-ml', description: 'Prompt engineering, model fine-tuning, computer vision, and NLP.', icon: 'Cpu' },
    { id: 'cat-7', name: 'Content Writing & Copy', slug: 'content-writing', description: 'Blog posts, technical writing, SEO articles, and marketing copy.', icon: 'Feather' },
    { id: 'cat-8', name: 'Digital Marketing & SEO', slug: 'digital-marketing', description: 'Search engine optimization, Google Ads, and social media campaigns.', icon: 'TrendingUp' },
    { id: 'cat-9', name: 'Video Editing & Motion', slug: 'video-editing', description: 'YouTube video editing, reels, TikToks, and motion graphics.', icon: 'Video' },
    { id: 'cat-10', name: 'Software Development', slug: 'software-development', description: 'Desktop software, scripts, APIs, automation, and tooling.', icon: 'Terminal' },
    { id: 'cat-11', name: 'Business & Startup Services', slug: 'business-services', description: 'Pitch decks, market research, business plans, and financial models.', icon: 'Briefcase' },
    { id: 'cat-12', name: 'Cloud & DevOps', slug: 'cloud-devops', description: 'Docker, CI/CD, AWS, Google Cloud, and server deployments.', icon: 'Cloud' }
  ];

  const skills = [
    { id: 'sk-1', name: 'React.js', category: 'Frontend' },
    { id: 'sk-2', name: 'Node.js', category: 'Backend' },
    { id: 'sk-3', name: 'JavaScript', category: 'Programming' },
    { id: 'sk-4', name: 'TypeScript', category: 'Programming' },
    { id: 'sk-5', name: 'Python', category: 'Programming' },
    { id: 'sk-6', name: 'Tailwind CSS', category: 'Frontend' },
    { id: 'sk-7', name: 'Figma', category: 'Design' },
    { id: 'sk-8', name: 'UI/UX Design', category: 'Design' },
    { id: 'sk-9', name: 'Flutter', category: 'Mobile' },
    { id: 'sk-10', name: 'React Native', category: 'Mobile' },
    { id: 'sk-11', name: 'PostgreSQL', category: 'Database' },
    { id: 'sk-12', name: 'MongoDB', category: 'Database' },
    { id: 'sk-13', name: 'Machine Learning', category: 'AI' },
    { id: 'sk-14', name: 'Data Analysis', category: 'Data' },
    { id: 'sk-15', name: 'Content Writing', category: 'Content' },
    { id: 'sk-16', name: 'SEO Strategy', category: 'Marketing' },
    { id: 'sk-17', name: 'Video Editing', category: 'Media' },
    { id: 'sk-18', name: 'Docker', category: 'DevOps' },
    { id: 'sk-19', name: 'Next.js', category: 'Frontend' },
    { id: 'sk-20', name: 'Graphic Design', category: 'Design' }
  ];

  const users = [
    {
      id: 'usr-admin',
      full_name: 'UniGigs Administrator',
      email: 'admin@unigigs.com',
      password_hash: adminPassword,
      phone: '+91 9876543210',
      role: 'admin',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      is_verified: true,
      status: 'active',
      created_at: '2026-01-10T08:00:00Z'
    },
    // Clients
    {
      id: 'usr-client-1',
      full_name: 'John Davis (TechCorp)',
      email: 'client@unigigs.com', // Primary test client
      password_hash: commonPassword,
      phone: '+1 415 555 2671',
      role: 'client',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      is_verified: true,
      status: 'active',
      created_at: '2026-02-01T10:00:00Z'
    },
    {
      id: 'usr-client-2',
      full_name: 'Sarah Jenkins (GrowthPulse)',
      email: 'sarah@growthpulse.io',
      password_hash: commonPassword,
      phone: '+1 212 555 8392',
      role: 'client',
      avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
      is_verified: true,
      status: 'active',
      created_at: '2026-02-15T11:00:00Z'
    },
    // Freelancers
    {
      id: 'usr-free-1',
      full_name: 'Rahul Sharma',
      email: 'freelancer@unigigs.com', // Primary test freelancer
      password_hash: commonPassword,
      phone: '+91 9988776655',
      role: 'freelancer',
      avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
      is_verified: true,
      status: 'active',
      created_at: '2026-01-15T09:30:00Z'
    },
    {
      id: 'usr-free-2',
      full_name: 'Ananya Patel',
      email: 'ananya.design@unigigs.com',
      password_hash: commonPassword,
      phone: '+91 9812345678',
      role: 'freelancer',
      avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
      is_verified: true,
      status: 'active',
      created_at: '2026-01-20T14:15:00Z'
    },
    {
      id: 'usr-free-3',
      full_name: 'Rohan Gupta',
      email: 'rohan.ai@unigigs.com',
      password_hash: commonPassword,
      phone: '+91 9123456780',
      role: 'freelancer',
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
      is_verified: true,
      status: 'active',
      created_at: '2026-02-05T12:00:00Z'
    },
    {
      id: 'usr-free-4',
      full_name: 'Priya Singh',
      email: 'priya.writer@unigigs.com',
      password_hash: commonPassword,
      phone: '+91 9876501234',
      role: 'freelancer',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
      is_verified: true,
      status: 'active',
      created_at: '2026-02-10T16:45:00Z'
    }
  ];

  const clientProfiles = [
    {
      id: 'cp-1',
      user_id: 'usr-client-1',
      company_name: 'TechCorp Solutions Inc.',
      company_website: 'https://techcorp-demo.io',
      industry: 'Enterprise Software & Cloud',
      company_size: '25-50 employees',
      about_company: 'A high-growth SaaS accelerator helping tech ventures build scalable web and mobile software with top university talent.',
      total_spent: 4850.00,
      posted_projects_count: 5,
      hired_freelancers_count: 3,
      average_rating: 4.90
    },
    {
      id: 'cp-2',
      user_id: 'usr-client-2',
      company_name: 'GrowthPulse Studio',
      company_website: 'https://growthpulse-demo.com',
      industry: 'Digital Marketing & Content',
      company_size: '10-20 employees',
      about_company: 'Boutique digital agency delivering performance marketing, branding, and content creation for modern startups.',
      total_spent: 2400.00,
      posted_projects_count: 3,
      hired_freelancers_count: 2,
      average_rating: 5.00
    }
  ];

  const freelancerProfiles = [
    {
      id: 'fp-1',
      user_id: 'usr-free-1',
      headline: 'Full-Stack React & Node.js Developer | CS Senior @ IIT Bombay',
      about_me: 'Passionate computer science senior with 2+ years of experience building responsive web applications with React, Node.js, Express, and PostgreSQL. Dedicated to clean code, responsive UX, and on-time delivery.',
      college: 'Indian Institute of Technology, Bombay',
      degree: 'B.Tech in Computer Science and Engineering',
      graduation_year: 2026,
      hourly_rate: 25.00,
      experience_level: 'intermediate',
      resume_url: '/uploads/resumes/rahul_resume.pdf',
      github_url: 'https://github.com/rahul-unigigs',
      linkedin_url: 'https://linkedin.com/in/rahul-unigigs',
      website_url: 'https://rahulsharma.dev',
      languages: 'English (Fluent), Hindi (Native)',
      completed_projects_count: 8,
      total_earnings: 3250.00,
      average_rating: 4.95,
      total_reviews_count: 7,
      profile_completion_percentage: 95
    },
    {
      id: 'fp-2',
      user_id: 'usr-free-2',
      headline: 'UI/UX Product Designer & Brand Strategist | NID Graduate',
      about_me: 'Design student specializing in modern SaaS design systems, mobile app interfaces in Figma, and human-centered design. I turn complex product workflows into delightful, clean digital experiences.',
      college: 'National Institute of Design (NID)',
      degree: 'B.Des in Digital Interface Design',
      graduation_year: 2026,
      hourly_rate: 30.00,
      experience_level: 'expert',
      resume_url: '/uploads/resumes/ananya_resume.pdf',
      github_url: 'https://github.com/ananya-design',
      linkedin_url: 'https://linkedin.com/in/ananya-unigigs',
      website_url: 'https://ananyadesigns.portfolio.site',
      languages: 'English (Fluent), Gujarati (Native), Hindi (Conversational)',
      completed_projects_count: 12,
      total_earnings: 4500.00,
      average_rating: 5.00,
      total_reviews_count: 11,
      profile_completion_percentage: 100
    },
    {
      id: 'fp-3',
      user_id: 'usr-free-3',
      headline: 'AI/ML Engineer & Python Data Analyst | BITS Pilani',
      about_me: 'Machine learning practitioner experienced in PyTorch, scikit-learn, LangChain, and data pipeline construction. Keen on solving business challenges with intelligent AI models.',
      college: 'BITS Pilani',
      degree: 'M.Sc (Tech) in Information Systems & AI',
      graduation_year: 2026,
      hourly_rate: 35.00,
      experience_level: 'intermediate',
      resume_url: '/uploads/resumes/rohan_resume.pdf',
      github_url: 'https://github.com/rohan-ai',
      linkedin_url: 'https://linkedin.com/in/rohan-unigigs',
      website_url: 'https://rohan-ml.tech',
      languages: 'English (Fluent), Hindi (Fluent)',
      completed_projects_count: 6,
      total_earnings: 2800.00,
      average_rating: 4.90,
      total_reviews_count: 5,
      profile_completion_percentage: 90
    },
    {
      id: 'fp-4',
      user_id: 'usr-free-4',
      headline: 'B2B SaaS Content Writer & Copywriter | Delhi University',
      about_me: 'Final-year Literature student crafting high-converting landing page copy, technical blog posts, and SEO-optimized articles that drive organic engagement and product signups.',
      college: 'Delhi University (St. Stephen\'s)',
      degree: 'B.A. (Hons) English & Communication',
      graduation_year: 2026,
      hourly_rate: 20.00,
      experience_level: 'beginner',
      resume_url: '/uploads/resumes/priya_resume.pdf',
      github_url: 'https://github.com/priyasingh',
      linkedin_url: 'https://linkedin.com/in/priya-unigigs',
      website_url: 'https://priyawrites.substack.com',
      languages: 'English (Native/Fluent), Hindi (Fluent)',
      completed_projects_count: 5,
      total_earnings: 1200.00,
      average_rating: 4.85,
      total_reviews_count: 4,
      profile_completion_percentage: 85
    }
  ];

  const projects = [
    {
      id: 'proj-1',
      client_id: 'usr-client-1',
      category_id: 'cat-1',
      title: 'Modern E-Commerce Dashboard with React & Tailwind CSS',
      description: 'We are looking for a talented student front-end developer to build a modern analytics dashboard for our retail marketplace. The dashboard needs responsive sales charts, order management tables with filters, customer summary views, and dark mode support.\n\nDeliverables:\n- 5 Core dashboard views (Overview, Orders, Inventory, Customers, Settings)\n- Integration with mock JSON REST endpoints\n- Smooth transitions and clean Tailwind styling',
      budget: 650.00,
      payment_type: 'fixed',
      project_duration: '2-3 weeks',
      deadline: '2026-12-20T18:00:00Z',
      application_deadline: '2026-12-05T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'In Progress',
      featured: true,
      views_count: 142,
      proposals_count: 4,
      created_at: '2026-11-15T10:00:00Z'
    },
    {
      id: 'proj-2',
      client_id: 'usr-client-1',
      category_id: 'cat-3',
      title: 'SaaS Mobile App UI/UX Redesign in Figma',
      description: 'Need a creative UI/UX designer to redesign our task management mobile app. We want modern micro-interactions, clean iOS & Android typography guidelines, and an interactive prototype in Figma.\n\nRequirements:\n- 12 high-fidelity screens\n- Design token library (colors, typography, component states)\n- Clickable Figma prototype for user testing',
      budget: 450.00,
      payment_type: 'fixed',
      project_duration: '1-2 weeks',
      deadline: '2026-12-15T18:00:00Z',
      application_deadline: '2026-12-02T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: true,
      views_count: 98,
      proposals_count: 3,
      created_at: '2026-11-20T14:30:00Z'
    },
    {
      id: 'proj-3',
      client_id: 'usr-client-2',
      category_id: 'cat-7',
      title: 'Technical Blog Articles on Cloud Native Architecture (5 Posts)',
      description: 'Seeking a student or emerging writer with computer science background to write five 1,500-word educational articles explaining microservices, Docker containerization, Kubernetes basics, and API security. Tone should be engaging and informative for junior developers.',
      budget: 350.00,
      payment_type: 'fixed',
      project_duration: '3 weeks',
      deadline: '2026-12-25T18:00:00Z',
      application_deadline: '2026-12-10T23:59:59Z',
      experience_level: 'beginner',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 67,
      proposals_count: 2,
      created_at: '2026-11-22T09:00:00Z'
    },
    {
      id: 'proj-4',
      client_id: 'usr-client-2',
      category_id: 'cat-6',
      title: 'Customer Sentiment Analysis Pipeline using Python & HuggingFace',
      description: 'Build a Python sentiment classification script that ingests customer reviews from CSV files, runs sentiment polarity analysis, and outputs a summarized report with key topic tags and word clouds.',
      budget: 500.00,
      payment_type: 'fixed',
      project_duration: '2 weeks',
      deadline: '2026-12-18T18:00:00Z',
      application_deadline: '2026-12-08T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: true,
      views_count: 110,
      proposals_count: 5,
      created_at: '2026-11-23T11:15:00Z'
    },
    {
      id: 'proj-5',
      client_id: 'usr-client-1',
      category_id: 'cat-2',
      title: 'Cross-Platform Student Attendance Tracker (Flutter)',
      description: 'We need a simple Flutter mobile app that allows student clubs to scan QR codes and mark attendance for campus events. Should support local offline caching and sync to Supabase/Firebase.',
      budget: 700.00,
      payment_type: 'fixed',
      project_duration: '3-4 weeks',
      deadline: '2027-01-05T18:00:00Z',
      application_deadline: '2026-12-15T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 85,
      proposals_count: 1,
      created_at: '2026-11-24T15:00:00Z'
    },
    {
      id: 'proj-6',
      client_id: 'usr-client-1',
      category_id: 'cat-1',
      title: 'REST API & Authentication Backend for University Job Board',
      description: 'Completed backend project: Created Node.js/Express REST APIs with JWT authentication, PostgreSQL relational schema, and role-based access control.',
      budget: 600.00,
      payment_type: 'fixed',
      project_duration: '2 weeks',
      deadline: '2026-11-10T18:00:00Z',
      application_deadline: '2026-10-30T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Completed',
      featured: false,
      views_count: 130,
      proposals_count: 6,
      created_at: '2026-10-25T10:00:00Z'
    }
  ];

  const projectSkills = [
    { id: 'ps-1', project_id: 'proj-1', skill_id: 'sk-1' }, // React
    { id: 'ps-2', project_id: 'proj-1', skill_id: 'sk-6' }, // Tailwind
    { id: 'ps-3', project_id: 'proj-1', skill_id: 'sk-3' }, // JavaScript
    { id: 'ps-4', project_id: 'proj-2', skill_id: 'sk-7' }, // Figma
    { id: 'ps-5', project_id: 'proj-2', skill_id: 'sk-8' }, // UI/UX
    { id: 'ps-6', project_id: 'proj-3', skill_id: 'sk-15' }, // Writing
    { id: 'ps-7', project_id: 'proj-3', skill_id: 'sk-16' }, // SEO
    { id: 'ps-8', project_id: 'proj-4', skill_id: 'sk-5' }, // Python
    { id: 'ps-9', project_id: 'proj-4', skill_id: 'sk-13' }, // ML
    { id: 'ps-10', project_id: 'proj-4', skill_id: 'sk-14' }, // Data Analysis
    { id: 'ps-11', project_id: 'proj-5', skill_id: 'sk-9' }, // Flutter
    { id: 'ps-12', project_id: 'proj-6', skill_id: 'sk-2' }, // Node.js
    { id: 'ps-13', project_id: 'proj-6', skill_id: 'sk-11' } // PostgreSQL
  ];

  const applications = [
    {
      id: 'app-1',
      project_id: 'proj-1',
      freelancer_id: 'usr-free-1',
      cover_letter: 'Hi John, I am a senior CS student at IIT Bombay with extensive production experience building responsive React and Tailwind applications. I have built multiple complex SaaS dashboards with interactive charts and clean modular code. I can deliver this within 2 weeks with full responsiveness.',
      bid_amount: 650.00,
      estimated_duration: '14 days',
      status: 'Accepted',
      created_at: '2026-11-16T11:00:00Z'
    },
    {
      id: 'app-2',
      project_id: 'proj-2',
      freelancer_id: 'usr-free-2',
      cover_letter: 'Hello, as an interface design student at NID, I have designed dozens of mobile apps and design systems in Figma. I understand the nuances of iOS human interface guidelines and material design. Excited to collaborate on your mobile app redesign!',
      bid_amount: 450.00,
      estimated_duration: '10 days',
      status: 'Shortlisted',
      created_at: '2026-11-21T15:30:00Z'
    },
    {
      id: 'app-3',
      project_id: 'proj-4',
      freelancer_id: 'usr-free-3',
      cover_letter: 'Hi Sarah, I specialize in NLP and text sentiment analysis pipelines in Python. I have worked with RoBERTa, VADER, and transformer architectures to analyze consumer reviews. I can build an automated, clean Python CLI script with CSV reporting.',
      bid_amount: 480.00,
      estimated_duration: '10 days',
      status: 'Submitted',
      created_at: '2026-11-23T14:00:00Z'
    },
    {
      id: 'app-4',
      project_id: 'proj-6',
      freelancer_id: 'usr-free-1',
      cover_letter: 'Completed project application for backend authentication & API design.',
      bid_amount: 600.00,
      estimated_duration: '14 days',
      status: 'Accepted',
      created_at: '2026-10-26T12:00:00Z'
    }
  ];

  const contracts = [
    {
      id: 'cnt-1',
      project_id: 'proj-1',
      application_id: 'app-1',
      client_id: 'usr-client-1',
      freelancer_id: 'usr-free-1',
      title: 'Modern E-Commerce Dashboard with React & Tailwind CSS',
      agreed_budget: 650.00,
      deadline: '2026-12-20T18:00:00Z',
      status: 'In Progress',
      payment_status: 'Funded',
      created_at: '2026-11-17T14:00:00Z'
    },
    {
      id: 'cnt-2',
      project_id: 'proj-6',
      application_id: 'app-4',
      client_id: 'usr-client-1',
      freelancer_id: 'usr-free-1',
      title: 'REST API & Authentication Backend for University Job Board',
      agreed_budget: 600.00,
      deadline: '2026-11-10T18:00:00Z',
      status: 'Completed',
      payment_status: 'Released',
      created_at: '2026-10-28T10:00:00Z'
    }
  ];

  const milestones = [
    {
      id: 'mls-1',
      contract_id: 'cnt-1',
      title: 'Phase 1: Wireframe Implementation & Responsive Layout',
      description: 'Setup project scaffolding, navigation, dark mode toggle, and responsive grid layouts.',
      amount: 300.00,
      due_date: '2026-12-05T18:00:00Z',
      status: 'Submitted',
      created_at: '2026-11-17T14:30:00Z'
    },
    {
      id: 'mls-2',
      contract_id: 'cnt-1',
      title: 'Phase 2: Data Tables, Chart Visualizations & State Management',
      description: 'Integrate Recharts, interactive filtering, and order status updates.',
      amount: 350.00,
      due_date: '2026-12-20T18:00:00Z',
      status: 'In Progress',
      created_at: '2026-11-17T14:30:00Z'
    },
    {
      id: 'mls-3',
      contract_id: 'cnt-2',
      title: 'Backend API & Database Deployment',
      description: 'Full REST API delivered and verified with PostgreSQL database.',
      amount: 600.00,
      due_date: '2026-11-10T18:00:00Z',
      status: 'Approved',
      created_at: '2026-10-28T10:30:00Z'
    }
  ];

  const submissions = [
    {
      id: 'sub-1',
      contract_id: 'cnt-1',
      milestone_id: 'mls-1',
      freelancer_id: 'usr-free-1',
      notes: 'Completed Phase 1 layout scaffolding! Added sidebar navigation, top bar, overview stats cards, and theme switcher. Tested on mobile and desktop viewports.',
      attachment_urls: 'https://github.com/rahul-unigigs/ecommerce-dashboard',
      external_link: 'https://ecommerce-dashboard-preview.vercel.app',
      status: 'Submitted',
      feedback: 'Looking fantastic Rahul! The dark mode styling is very clean. Please proceed with Phase 2 chart integrations.',
      created_at: '2026-11-25T16:00:00Z'
    }
  ];

  const payments = [
    {
      id: 'pay-1',
      contract_id: 'cnt-1',
      client_id: 'usr-client-1',
      freelancer_id: 'usr-free-1',
      amount: 650.00,
      platform_fee: 32.50, // 5% platform fee
      freelancer_amount: 617.50,
      razorpay_order_id: 'order_test_9921203',
      razorpay_payment_id: 'pay_test_8831920',
      razorpay_signature: 'sig_test_verified_hash_998822',
      payment_method: 'card',
      status: 'Paid',
      created_at: '2026-11-17T14:05:00Z'
    },
    {
      id: 'pay-2',
      contract_id: 'cnt-2',
      client_id: 'usr-client-1',
      freelancer_id: 'usr-free-1',
      amount: 600.00,
      platform_fee: 30.00,
      freelancer_amount: 570.00,
      razorpay_order_id: 'order_test_7719283',
      razorpay_payment_id: 'pay_test_6619281',
      razorpay_signature: 'sig_test_verified_hash_771122',
      payment_method: 'upi',
      status: 'Paid',
      created_at: '2026-10-28T10:05:00Z'
    }
  ];

  const reviews = [
    {
      id: 'rev-1',
      contract_id: 'cnt-2',
      reviewer_id: 'usr-client-1',
      reviewee_id: 'usr-free-1',
      rating: 5,
      comment: 'Rahul did an outstanding job on our REST API backend! Excellent communication, super clean code, and delivered two days ahead of schedule. Highly recommended student talent!',
      role_type: 'freelancer',
      created_at: '2026-11-11T12:00:00Z'
    },
    {
      id: 'rev-2',
      contract_id: 'cnt-2',
      reviewer_id: 'usr-free-1',
      reviewee_id: 'usr-client-1',
      rating: 5,
      comment: 'John was an incredible client to work with. Very clear requirements, prompt milestone approvals, and supportive feedback throughout. Would love to collaborate again!',
      role_type: 'client',
      created_at: '2026-11-11T13:30:00Z'
    }
  ];

  const conversations = [
    {
      id: 'conv-1',
      project_id: 'proj-1',
      last_message: 'Hi Rahul, Phase 1 looks great! Looking forward to Phase 2 charts.',
      last_message_at: '2026-11-25T17:00:00Z',
      created_at: '2026-11-16T12:00:00Z'
    }
  ];

  const conversationMembers = [
    { id: 'cm-1', conversation_id: 'conv-1', user_id: 'usr-client-1', unread_count: 0 },
    { id: 'cm-2', conversation_id: 'conv-1', user_id: 'usr-free-1', unread_count: 0 }
  ];

  const messages = [
    {
      id: 'msg-1',
      conversation_id: 'conv-1',
      sender_id: 'usr-client-1',
      message: 'Hi Rahul, welcome to the project! Let me know if you need any additional assets for the e-commerce dashboard.',
      created_at: '2026-11-17T15:00:00Z'
    },
    {
      id: 'msg-2',
      conversation_id: 'conv-1',
      sender_id: 'usr-free-1',
      message: 'Thanks John! Everything in the spec is clear. I have completed Phase 1 layout and submitted it for your review.',
      created_at: '2026-11-25T16:15:00Z'
    },
    {
      id: 'msg-3',
      conversation_id: 'conv-1',
      sender_id: 'usr-client-1',
      message: 'Hi Rahul, Phase 1 looks great! Looking forward to Phase 2 charts.',
      created_at: '2026-11-25T17:00:00Z'
    }
  ];

  const notifications = [
    {
      id: 'notif-1',
      user_id: 'usr-free-1',
      title: 'Milestone 1 Submitted',
      message: 'Your deliverable for "Phase 1: Wireframe Implementation" was submitted to John Davis.',
      type: 'milestone',
      link: '/freelancer/contracts/cnt-1',
      is_read: false,
      created_at: '2026-11-25T16:00:00Z'
    },
    {
      id: 'notif-2',
      user_id: 'usr-client-1',
      title: 'Work Deliverable Submitted',
      message: 'Rahul Sharma submitted work for review on "Modern E-Commerce Dashboard".',
      type: 'submission',
      link: '/client/contracts/cnt-1',
      is_read: false,
      created_at: '2026-11-25T16:01:00Z'
    },
    {
      id: 'notif-3',
      user_id: 'usr-free-1',
      title: 'Payment Received',
      message: 'Payment of $570.00 has been credited to your UniGigs earnings for project REST API Backend.',
      type: 'payment',
      link: '/freelancer/earnings',
      is_read: true,
      created_at: '2026-11-11T12:05:00Z'
    }
  ];

  const portfolioProjects = [
    {
      id: 'port-1',
      freelancer_id: 'usr-free-1',
      title: 'CampusEvent - Student Event Ticketing Platform',
      description: 'A responsive full-stack platform built with React, Node.js, and PostgreSQL that allows university clubs to create events, sell digital tickets with QR validation, and track attendee check-ins.',
      image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
      technologies: 'React, Node.js, Express, PostgreSQL, Tailwind CSS',
      project_url: 'https://github.com/rahul-unigigs/campusevent'
    },
    {
      id: 'port-2',
      freelancer_id: 'usr-free-1',
      title: 'DevPulse - Developer Productivity Dashboard',
      description: 'Interactive analytics dashboard displaying GitHub commit metrics, Jira ticket burn-down charts, and sprint velocity using Recharts and Tailwind.',
      image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      technologies: 'React, Recharts, Tailwind CSS, REST APIs',
      project_url: 'https://github.com/rahul-unigigs/devpulse'
    },
    {
      id: 'port-3',
      freelancer_id: 'usr-free-2',
      title: 'FinEd - Gamified Financial Literacy App for Students',
      description: 'End-to-end UX research, wireframing, and high-fidelity prototype designed in Figma for an interactive mobile finance app helping students budget and invest.',
      image_url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80',
      technologies: 'Figma, Design Systems, Mobile UI, Prototyping',
      project_url: 'https://www.figma.com/@ananyadesign'
    }
  ];

  const platformSettings = [
    { key: 'platform_fee_percent', value: '5', description: 'Student platform fee percentage (5%)' },
    { key: 'min_project_budget', value: '25', description: 'Minimum allowed project budget in USD ($25)' },
    { key: 'enable_ai_recommendations', value: 'true', description: 'Enable intelligent AI gig matching' },
    { key: 'maintenance_mode', value: 'false', description: 'Platform maintenance mode toggle' }
  ];

  return {
    users,
    freelancerProfiles,
    clientProfiles,
    categories,
    skills,
    projects,
    projectSkills,
    applications,
    contracts,
    milestones,
    submissions,
    payments,
    reviews,
    conversations,
    conversationMembers,
    messages,
    notifications,
    portfolioProjects,
    platformSettings
  };
}

module.exports = { getSeedData };
