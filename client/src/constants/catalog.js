import { DEFAULT_CATEGORIES } from './categories';

export const DEFAULT_SKILLS = [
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

const catById = Object.fromEntries(DEFAULT_CATEGORIES.map((c) => [c.id, c]));
const skillById = Object.fromEntries(DEFAULT_SKILLS.map((s) => [s.id, s]));

function makeProject(id, category_id, title, description, budget, project_duration, daysOut, experience_level, featured, skillIds) {
  const now = Date.now();
  return {
    id,
    client_id: null,
    client_display_name: 'UniGigs Partner Network',
    category_id,
    category: catById[category_id] || { id: category_id, name: 'General', slug: 'general' },
    title,
    description,
    budget,
    payment_type: 'fixed',
    project_duration,
    deadline: new Date(now + daysOut * 86400000).toISOString(),
    created_at: new Date(now - (20 - Number(id.split('-')[1] || 1)) * 86400000).toISOString(),
    experience_level,
    status: 'Open',
    featured,
    proposals_count: featured ? 4 : 2,
    skills: skillIds.map((sid) => skillById[sid]).filter(Boolean),
    client: {
      id: 'partner',
      full_name: 'UniGigs Partner',
      company_name: 'UniGigs Partner Network',
      avatar_url: ''
    }
  };
}

export const DEFAULT_PROJECTS = [
  makeProject('proj-1', 'cat-1', 'Modern E-Commerce Dashboard with React & Tailwind CSS', 'Build a responsive analytics dashboard for a retail marketplace with sales charts, order management tables, and dark mode support.', 650, '2-3 weeks', 21, 'intermediate', true, ['sk-1', 'sk-6', 'sk-3']),
  makeProject('proj-2', 'cat-2', 'Cross-Platform Student Planner Mobile App in Flutter', 'Build an intuitive Android and iOS planner app for students to manage class schedules, assignment deadlines, and study timers.', 850, '3-4 weeks', 28, 'intermediate', true, ['sk-9', 'sk-10']),
  makeProject('proj-3', 'cat-3', 'Mobile App UI/UX Redesign & Interactive Figma Prototype', 'Revamp our campus social marketplace app with modern visual hierarchy, Figma component library, and interactive user flows.', 450, '1-2 weeks', 14, 'beginner', true, ['sk-7', 'sk-8']),
  makeProject('proj-4', 'cat-4', 'Startup Brand Identity Kit, Logo & Social Media Assets', 'Create a complete visual brand package including minimal vector logos, typography palette, brand guidelines PDF, and 10 promotional banners.', 350, '1 week', 10, 'beginner', false, ['sk-20', 'sk-7']),
  makeProject('proj-5', 'cat-5', 'AI Customer Support Chatbot & Knowledge Base Agent', 'Develop an AI assistant powered by OpenAI GPT-4o and vector embeddings capable of answering student onboarding questions accurately.', 750, '2 weeks', 18, 'intermediate', true, ['sk-23', 'sk-5']),
  makeProject('proj-6', 'cat-6', 'Computer Vision Image Classification Model in PyTorch', 'Train and evaluate a custom convolutional neural network to classify defect patterns in industrial manufacturing photos with 92%+ accuracy.', 900, '3 weeks', 25, 'expert', true, ['sk-24', 'sk-13']),
  makeProject('proj-7', 'cat-7', 'Customer Churn Prediction & Data Cleaning Pipeline', 'Perform exploratory data analysis in Python (pandas, scikit-learn) on 50,000+ historical subscription logs and output visual churn insight reports.', 550, '2 weeks', 16, 'intermediate', false, ['sk-14', 'sk-5']),
  makeProject('proj-8', 'cat-8', 'Interactive Sales & Revenue PowerBI Dashboard with SQL', 'Connect PostgreSQL tables to a multi-tab PowerBI executive dashboard displaying regional revenue trends, KPIs, and cohort retention.', 480, '1-2 weeks', 14, 'beginner', false, ['sk-25', 'sk-11']),
  makeProject('proj-9', 'cat-9', 'SaaS Product Launch SEO Audit & Social Growth Plan', 'Conduct a full technical SEO audit, research 50 high-intent keywords, and design a 30-day multi-channel organic social media content calendar.', 400, '2 weeks', 15, 'beginner', false, ['sk-16']),
  makeProject('proj-10', 'cat-10', 'Technical Blog Series & Developer Documentation Copy', 'Write 5 long-form technical tutorials (1,200+ words each) covering React performance tuning, cloud APIs, and modern developer tooling.', 320, '2 weeks', 14, 'beginner', false, ['sk-15']),
  makeProject('proj-11', 'cat-11', 'YouTube Product Launch Promo & Short-Form Reels Editing', 'Edit a high-energy 2-minute product launch trailer plus 4 vertical TikTok/Instagram Reels with kinetic captions and sound effects.', 380, '1 week', 10, 'intermediate', false, ['sk-17']),
  makeProject('proj-12', 'cat-12', 'Cross-Platform Desktop File Organizer & Sync Utility', 'Create a lightweight CLI/Electron utility for Windows and macOS that automates folder backup synchronization and logs transfer hashes.', 600, '2-3 weeks', 20, 'intermediate', false, ['sk-3']),
  makeProject('proj-13', 'cat-13', 'Enterprise Inventory REST Microservice in Spring Boot', 'Develop a production-ready Java Spring Boot microservice with JWT authentication, JPA/Hibernate persistence, and Swagger OpenAPI specs.', 800, '3 weeks', 22, 'intermediate', true, ['sk-21', 'sk-22']),
  makeProject('proj-14', 'cat-14', 'FastAPI Async Scraper & Automated Price Tracker', 'Build a robust Python FastAPI microservice with asynchronous web scraping workers that track daily competitor pricing and export JSON/CSV feeds.', 520, '2 weeks', 16, 'intermediate', false, ['sk-5', 'sk-30']),
  makeProject('proj-15', 'cat-15', 'AWS ECS Docker Deployment & CI/CD Pipeline Setup', 'Containerize our Node.js and React microservices with multi-stage Dockerfiles and configure an automated GitHub Actions pipeline to AWS.', 750, '2 weeks', 18, 'expert', false, ['sk-18', 'sk-26']),
  makeProject('proj-16', 'cat-16', 'Web Application Vulnerability Assessment & Security Audit', 'Conduct a thorough penetration test and OWASP Top 10 security review on our staging environment and provide an actionable remediation report.', 700, '2 weeks', 20, 'expert', true, ['sk-27']),
  makeProject('proj-17', 'cat-17', 'Seed-Round Investor Pitch Deck & 3-Year Financial Model', 'Review our university startup pitch deck and construct a 3-year revenue and expense forecast model in Excel/Google Sheets.', 500, '2 weeks', 18, 'intermediate', false, ['sk-28']),
  makeProject('proj-18', 'cat-18', 'E-Commerce Product Showcase & Photo Retouching', 'Professional color grading, background removal, and high-resolution retouching for 25 lifestyle merchandise photos.', 280, '1 week', 12, 'beginner', false, ['sk-29'])
];
