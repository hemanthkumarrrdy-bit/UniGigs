const bcrypt = require('bcryptjs');

async function getSeedData() {
  const commonPassword = await bcrypt.hash('Password@123', 10);
  const adminPassword = await bcrypt.hash('Admin@123', 10);

  const categories = [
    { id: 'cat-1', name: 'Web Development', slug: 'web-development', description: 'Full-stack, frontend, and backend web applications with React, Node.js & modern tools.', icon: 'Code' },
    { id: 'cat-2', name: 'App Development', slug: 'app-development', description: 'Cross-platform iOS and Android mobile apps with Flutter, React Native, and Swift.', icon: 'Smartphone' },
    { id: 'cat-3', name: 'UI/UX Design', slug: 'ui-ux-design', description: 'User-centered Figma mockups, interactive prototypes, and modern design systems.', icon: 'Layout' },
    { id: 'cat-4', name: 'Graphic Design', slug: 'graphic-design', description: 'Brand identities, vector illustrations, promotional banners, and social assets.', icon: 'Palette' },
    { id: 'cat-5', name: 'Artificial Intelligence', slug: 'artificial-intelligence', description: 'LLM integrations, AI agents, OpenAI API apps, and prompt engineering.', icon: 'Bot' },
    { id: 'cat-6', name: 'Machine Learning', slug: 'machine-learning', description: 'Predictive models, computer vision, PyTorch, scikit-learn, and neural networks.', icon: 'Cpu' },
    { id: 'cat-7', name: 'Data Science', slug: 'data-science', description: 'Exploratory data analysis, statistical modeling, pandas, and data pipelines.', icon: 'Database' },
    { id: 'cat-8', name: 'Data Analytics', slug: 'data-analytics', description: 'Business dashboards, SQL querying, PowerBI, Tableau, and revenue metric tracking.', icon: 'BarChart2' },
    { id: 'cat-9', name: 'Digital Marketing', slug: 'digital-marketing', description: 'SEO growth strategies, social media campaigns, Google Ads, and outreach.', icon: 'TrendingUp' },
    { id: 'cat-10', name: 'Content Writing', slug: 'content-writing', description: 'Technical documentation, blog articles, SEO copywriting, and newsletters.', icon: 'Feather' },
    { id: 'cat-11', name: 'Video Editing', slug: 'video-editing', description: 'YouTube video production, TikTok/Reels motion effects, and sound design.', icon: 'Video' },
    { id: 'cat-12', name: 'Software Development', slug: 'software-development', description: 'Desktop utilities, automation scripts, CLI tools, and system integrations.', icon: 'Terminal' },
    { id: 'cat-13', name: 'Java Development', slug: 'java-development', description: 'Enterprise Spring Boot microservices, backend APIs, and object-oriented architectures.', icon: 'Coffee' },
    { id: 'cat-14', name: 'Python Development', slug: 'python-development', description: 'Django, FastAPI, web scrapers, data processing scripts, and automation bots.', icon: 'Binary' },
    { id: 'cat-15', name: 'Cloud Computing', slug: 'cloud-computing', description: 'AWS, Google Cloud, Docker containerization, Kubernetes, and serverless hosting.', icon: 'Cloud' },
    { id: 'cat-16', name: 'Cybersecurity', slug: 'cybersecurity', description: 'Vulnerability assessments, code audits, penetration testing, and security hardening.', icon: 'Shield' },
    { id: 'cat-17', name: 'Business Services', slug: 'business-services', description: 'Investor pitch decks, financial models, market validation, and business plans.', icon: 'Briefcase' },
    { id: 'cat-18', name: 'Photography', slug: 'photography', description: 'Product photography, photo retouching, campus events, and visual styling.', icon: 'Camera' }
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
    { id: 'sk-20', name: 'Graphic Design', category: 'Design' },
    { id: 'sk-21', name: 'Java', category: 'Programming' },
    { id: 'sk-22', name: 'Spring Boot', category: 'Backend' },
    { id: 'sk-23', name: 'OpenAI API', category: 'AI' },
    { id: 'sk-24', name: 'PyTorch', category: 'AI' },
    { id: 'sk-25', name: 'PowerBI', category: 'Data' },
    { id: 'sk-26', name: 'AWS Cloud', category: 'Cloud' },
    { id: 'sk-27', name: 'Penetration Testing', category: 'Security' },
    { id: 'sk-28', name: 'Financial Modeling', category: 'Business' },
    { id: 'sk-29', name: 'Photo Editing', category: 'Media' },
    { id: 'sk-30', name: 'FastAPI', category: 'Backend' }
  ];

  const users = [
    {
      id: 'usr-admin',
      full_name: 'UniGigs Administrator',
      email: 'admin@unigigs.com',
      password_hash: adminPassword,
      phone: '',
      role: 'admin',
      avatar_url: 'https://api.dicebear.com/7.x/initials/svg?seed=UniGigs%20Admin',
      is_verified: true,
      status: 'active',
      created_at: '2026-01-10T08:00:00Z'
    },
    {
      id: 'usr-client-1',
      full_name: 'UniGigs Partner',
      email: 'client@unigigs.com',
      password_hash: commonPassword,
      phone: '',
      role: 'client',
      avatar_url: 'https://api.dicebear.com/7.x/initials/svg?seed=UniGigs%20Partner',
      is_verified: true,
      status: 'active',
      created_at: '2026-02-01T10:00:00Z'
    }
  ];

  const clientProfiles = [
    {
      id: 'cp-1',
      user_id: 'usr-client-1',
      company_name: 'UniGigs Partner Network',
      company_website: 'https://unigigs.com',
      industry: 'Technology & Digital Services',
      company_size: '10-50 employees',
      about_company: 'Verified university & industry partner posting curated freelance opportunities across all 18 student disciplines.',
      total_spent: 0,
      posted_projects_count: 18,
      hired_freelancers_count: 0,
      average_rating: 5.0
    }
  ];

  const freelancerProfiles = [];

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
      status: 'Open',
      featured: true,
      views_count: 142,
      proposals_count: 4,
      created_at: '2026-11-15T10:00:00Z'
    },
    {
      id: 'proj-2',
      client_id: 'usr-client-1',
      category_id: 'cat-2',
      title: 'Cross-Platform Student Attendance Tracker (Flutter & Firebase)',
      description: 'We need a simple Flutter mobile app that allows student clubs to scan QR codes and mark attendance for campus events. Should support local offline caching and sync to Supabase/Firebase with instant export to CSV.',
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
      featured: true,
      views_count: 85,
      proposals_count: 2,
      created_at: '2026-11-24T15:00:00Z'
    },
    {
      id: 'proj-3',
      client_id: 'usr-client-1',
      category_id: 'cat-3',
      title: 'SaaS Mobile & Web App UI/UX Redesign in Figma',
      description: 'Need a creative UI/UX designer to redesign our task management platform. We want modern micro-interactions, clean typography guidelines, mobile responsiveness, and an interactive prototype in Figma.\n\nRequirements:\n- 12 high-fidelity screens\n- Design token library (colors, typography, component states)\n- Clickable Figma prototype for user testing',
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
      id: 'proj-4',
      client_id: 'usr-client-1',
      category_id: 'cat-4',
      title: 'Brand Identity & Vector Illustration Pack for EdTech Startup',
      description: 'Looking for a student graphic designer to create a complete brand kit: logo variations, color palette, custom icons, and 8 vector illustrations for our university tutoring startup landing page.',
      budget: 350.00,
      payment_type: 'fixed',
      project_duration: '1-2 weeks',
      deadline: '2026-12-18T18:00:00Z',
      application_deadline: '2026-12-05T23:59:59Z',
      experience_level: 'beginner',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 64,
      proposals_count: 2,
      created_at: '2026-11-21T10:00:00Z'
    },
    {
      id: 'proj-5',
      client_id: 'usr-client-1',
      category_id: 'cat-5',
      title: 'Autonomous Customer Support AI Agent with LangChain & OpenAI',
      description: 'Build an AI assistant that answers student customer queries using our documentation markdown files. Needs prompt templates, retrieval-augmented generation (RAG), and a simple React chat widget.',
      budget: 850.00,
      payment_type: 'fixed',
      project_duration: '2-3 weeks',
      deadline: '2026-12-28T18:00:00Z',
      application_deadline: '2026-12-10T23:59:59Z',
      experience_level: 'expert',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: true,
      views_count: 156,
      proposals_count: 5,
      created_at: '2026-11-22T12:00:00Z'
    },
    {
      id: 'proj-6',
      client_id: 'usr-client-1',
      category_id: 'cat-6',
      title: 'Customer Sentiment Analysis Pipeline using Python & HuggingFace',
      description: 'Build a Python sentiment classification script that ingests customer reviews from CSV files, runs sentiment polarity analysis, and outputs a summarized report with key topic tags and word clouds.',
      budget: 520.00,
      payment_type: 'fixed',
      project_duration: '2 weeks',
      deadline: '2026-12-18T18:00:00Z',
      application_deadline: '2026-12-08T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 110,
      proposals_count: 3,
      created_at: '2026-11-23T11:15:00Z'
    },
    {
      id: 'proj-7',
      client_id: 'usr-client-1',
      category_id: 'cat-7',
      title: 'Student Retention & Course Performance Prediction with Pandas',
      description: 'Analyze an anonymized dataset of 15,000 students to identify early warning indicators for course dropouts. Build classification models in Python and generate visual correlation reports.',
      budget: 600.00,
      payment_type: 'fixed',
      project_duration: '2-3 weeks',
      deadline: '2026-12-22T18:00:00Z',
      application_deadline: '2026-12-07T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 79,
      proposals_count: 2,
      created_at: '2026-11-20T16:00:00Z'
    },
    {
      id: 'proj-8',
      client_id: 'usr-client-1',
      category_id: 'cat-8',
      title: 'Interactive Sales & Retention Business Dashboard in PowerBI',
      description: 'Design and deliver an executive dashboard in PowerBI or Tableau connected to our PostgreSQL database. Must track monthly recurring revenue, customer churn, and regional sales performance.',
      budget: 420.00,
      payment_type: 'fixed',
      project_duration: '1-2 weeks',
      deadline: '2026-12-16T18:00:00Z',
      application_deadline: '2026-12-04T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 92,
      proposals_count: 3,
      created_at: '2026-11-19T14:00:00Z'
    },
    {
      id: 'proj-9',
      client_id: 'usr-client-1',
      category_id: 'cat-9',
      title: 'SEO Audit, Keyword Strategy & Social Growth for Marketplace',
      description: 'Perform an in-depth on-page and technical SEO audit, create a content calendar targeting high-intent student keywords, and run targeted outreach campaigns on LinkedIn and Instagram.',
      budget: 380.00,
      payment_type: 'fixed',
      project_duration: '2 weeks',
      deadline: '2026-12-24T18:00:00Z',
      application_deadline: '2026-12-09T23:59:59Z',
      experience_level: 'beginner',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 58,
      proposals_count: 1,
      created_at: '2026-11-22T10:30:00Z'
    },
    {
      id: 'proj-10',
      client_id: 'usr-client-1',
      category_id: 'cat-10',
      title: 'Technical Blog Articles on Cloud Native Architecture (5 Posts)',
      description: 'Seeking a student writer with computer science background to write five 1,500-word educational articles explaining microservices, Docker containerization, Kubernetes basics, and API security.',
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
      id: 'proj-11',
      client_id: 'usr-client-1',
      category_id: 'cat-11',
      title: 'YouTube Coding Tutorials & Short-Form Reels Video Editing',
      description: 'Looking for a video editor with expertise in Premiere Pro or DaVinci Resolve to edit 8 educational programming videos (10 mins each) and cut engaging 60-second shorts with sound effects and captions.',
      budget: 450.00,
      payment_type: 'fixed',
      project_duration: '2-3 weeks',
      deadline: '2026-12-20T18:00:00Z',
      application_deadline: '2026-12-06T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: true,
      views_count: 104,
      proposals_count: 4,
      created_at: '2026-11-18T13:00:00Z'
    },
    {
      id: 'proj-12',
      client_id: 'usr-client-1',
      category_id: 'cat-12',
      title: 'Cross-Platform Desktop Task Automation Tool with Electron & Node',
      description: 'Build a desktop tool that automates repetitive spreadsheet data cleansing and generates PDF reports. Should run natively on Windows and macOS with an intuitive GUI.',
      budget: 580.00,
      payment_type: 'fixed',
      project_duration: '3 weeks',
      deadline: '2026-12-30T18:00:00Z',
      application_deadline: '2026-12-12T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 73,
      proposals_count: 2,
      created_at: '2026-11-21T15:00:00Z'
    },
    {
      id: 'proj-13',
      client_id: 'usr-client-1',
      category_id: 'cat-13',
      title: 'Spring Boot Microservices & JWT Authentication Architecture',
      description: 'Develop high-performance RESTful APIs in Java 17 using Spring Boot, Hibernate JPA, and PostgreSQL. Implement role-based security filters and comprehensive unit test coverage with JUnit.',
      budget: 750.00,
      payment_type: 'fixed',
      project_duration: '3-4 weeks',
      deadline: '2027-01-08T18:00:00Z',
      application_deadline: '2026-12-18T23:59:59Z',
      experience_level: 'expert',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: true,
      views_count: 118,
      proposals_count: 3,
      created_at: '2026-11-23T14:00:00Z'
    },
    {
      id: 'proj-14',
      client_id: 'usr-client-1',
      category_id: 'cat-14',
      title: 'Automated Web Scraping & Lead Enrichment Pipeline in Python',
      description: 'Write robust Python scripts using Playwright and BeautifulSoup to extract public business directory listings, clean the contact information, and automatically output structured JSON/CSV files.',
      budget: 380.00,
      payment_type: 'fixed',
      project_duration: '1-2 weeks',
      deadline: '2026-12-15T18:00:00Z',
      application_deadline: '2026-12-03T23:59:59Z',
      experience_level: 'beginner',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 65,
      proposals_count: 2,
      created_at: '2026-11-20T11:00:00Z'
    },
    {
      id: 'proj-15',
      client_id: 'usr-client-1',
      category_id: 'cat-15',
      title: 'Docker Containerization & AWS ECS Deployment Pipeline',
      description: 'Containerize a 3-tier Node.js and PostgreSQL web application using Docker Compose. Configure automated CI/CD deployments via GitHub Actions targeting AWS ECS Fargate.',
      budget: 620.00,
      payment_type: 'fixed',
      project_duration: '2 weeks',
      deadline: '2026-12-22T18:00:00Z',
      application_deadline: '2026-12-07T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 81,
      proposals_count: 2,
      created_at: '2026-11-21T09:30:00Z'
    },
    {
      id: 'proj-16',
      client_id: 'usr-client-1',
      category_id: 'cat-16',
      title: 'Web Application Vulnerability Assessment & Security Audit',
      description: 'Conduct a thorough penetration test and OWASP Top 10 security review on our test staging environment. Provide an actionable remediation report detailing potential SQLi, XSS, and CORS vulnerabilities.',
      budget: 700.00,
      payment_type: 'fixed',
      project_duration: '2 weeks',
      deadline: '2026-12-20T18:00:00Z',
      application_deadline: '2026-12-05T23:59:59Z',
      experience_level: 'expert',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: true,
      views_count: 122,
      proposals_count: 4,
      created_at: '2026-11-22T15:30:00Z'
    },
    {
      id: 'proj-17',
      client_id: 'usr-client-1',
      category_id: 'cat-17',
      title: 'Seed-Round Investor Pitch Deck & 3-Year Financial Model',
      description: 'We need a business or finance student to review our university startup pitch deck in PowerPoint/Keynote and construct a 3-year revenue and expense forecast model in Excel/Google Sheets.',
      budget: 500.00,
      payment_type: 'fixed',
      project_duration: '2 weeks',
      deadline: '2026-12-19T18:00:00Z',
      application_deadline: '2026-12-06T23:59:59Z',
      experience_level: 'intermediate',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 75,
      proposals_count: 2,
      created_at: '2026-11-20T13:00:00Z'
    },
    {
      id: 'proj-18',
      client_id: 'usr-client-1',
      category_id: 'cat-18',
      title: 'E-Commerce Product Showcase & Lifestyle Photo Retouching',
      description: 'Professional color grading, background removal, and high-resolution retouching for 25 student-crafted lifestyle merchandise photos. Must adhere to Amazon and Shopify visual standards.',
      budget: 280.00,
      payment_type: 'fixed',
      project_duration: '1 week',
      deadline: '2026-12-14T18:00:00Z',
      application_deadline: '2026-12-02T23:59:59Z',
      experience_level: 'beginner',
      work_location: 'Remote',
      is_remote: true,
      freelancers_needed: 1,
      status: 'Open',
      featured: false,
      views_count: 53,
      proposals_count: 1,
      created_at: '2026-11-23T09:00:00Z'
    }
  ];

  const projectSkills = [
    { id: 'ps-1', project_id: 'proj-1', skill_id: 'sk-1' }, // React
    { id: 'ps-2', project_id: 'proj-1', skill_id: 'sk-6' }, // Tailwind
    { id: 'ps-3', project_id: 'proj-1', skill_id: 'sk-3' }, // JavaScript
    { id: 'ps-4', project_id: 'proj-2', skill_id: 'sk-9' }, // Flutter
    { id: 'ps-5', project_id: 'proj-2', skill_id: 'sk-10' }, // React Native
    { id: 'ps-6', project_id: 'proj-3', skill_id: 'sk-7' }, // Figma
    { id: 'ps-7', project_id: 'proj-3', skill_id: 'sk-8' }, // UI/UX
    { id: 'ps-8', project_id: 'proj-4', skill_id: 'sk-20' }, // Graphic Design
    { id: 'ps-9', project_id: 'proj-4', skill_id: 'sk-7' }, // Figma
    { id: 'ps-10', project_id: 'proj-5', skill_id: 'sk-23' }, // OpenAI API
    { id: 'ps-11', project_id: 'proj-5', skill_id: 'sk-5' }, // Python
    { id: 'ps-12', project_id: 'proj-6', skill_id: 'sk-24' }, // PyTorch
    { id: 'ps-13', project_id: 'proj-6', skill_id: 'sk-13' }, // ML
    { id: 'ps-14', project_id: 'proj-7', skill_id: 'sk-14' }, // Data Analysis
    { id: 'ps-15', project_id: 'proj-7', skill_id: 'sk-5' }, // Python
    { id: 'ps-16', project_id: 'proj-8', skill_id: 'sk-25' }, // PowerBI
    { id: 'ps-17', project_id: 'proj-8', skill_id: 'sk-11' }, // PostgreSQL
    { id: 'ps-18', project_id: 'proj-9', skill_id: 'sk-16' }, // SEO Strategy
    { id: 'ps-19', project_id: 'proj-10', skill_id: 'sk-15' }, // Content Writing
    { id: 'ps-20', project_id: 'proj-11', skill_id: 'sk-17' }, // Video Editing
    { id: 'ps-21', project_id: 'proj-12', skill_id: 'sk-3' }, // JavaScript
    { id: 'ps-22', project_id: 'proj-13', skill_id: 'sk-21' }, // Java
    { id: 'ps-23', project_id: 'proj-13', skill_id: 'sk-22' }, // Spring Boot
    { id: 'ps-24', project_id: 'proj-14', skill_id: 'sk-5' }, // Python
    { id: 'ps-25', project_id: 'proj-14', skill_id: 'sk-30' }, // FastAPI
    { id: 'ps-26', project_id: 'proj-15', skill_id: 'sk-18' }, // Docker
    { id: 'ps-27', project_id: 'proj-15', skill_id: 'sk-26' }, // AWS
    { id: 'ps-28', project_id: 'proj-16', skill_id: 'sk-27' }, // Penetration Testing
    { id: 'ps-29', project_id: 'proj-17', skill_id: 'sk-28' }, // Financial Modeling
    { id: 'ps-30', project_id: 'proj-18', skill_id: 'sk-29' }  // Photo Editing
  ];

  const applications = [];
  const contracts = [];
  const milestones = [];
  const submissions = [];
  const payments = [];
  const reviews = [];
  const conversations = [];
  const conversationMembers = [];
  const messages = [];
  const notifications = [];
  const portfolioProjects = [];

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
