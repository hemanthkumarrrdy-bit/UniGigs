export const DEFAULT_CATEGORIES = [
  {
    id: 'cat-1',
    name: 'Web Development',
    slug: 'web-development',
    description: 'Full-stack, frontend, and backend web applications with React, Node.js & modern tools.',
    icon: 'Code',
    project_count: 1
  },
  {
    id: 'cat-2',
    name: 'App Development',
    slug: 'app-development',
    description: 'Cross-platform iOS and Android mobile apps with Flutter, React Native, and Swift.',
    icon: 'Smartphone',
    project_count: 1
  },
  {
    id: 'cat-3',
    name: 'UI/UX Design',
    slug: 'ui-ux-design',
    description: 'User-centered Figma mockups, interactive prototypes, and modern design systems.',
    icon: 'Layout',
    project_count: 1
  },
  {
    id: 'cat-4',
    name: 'Graphic Design',
    slug: 'graphic-design',
    description: 'Brand identities, vector illustrations, promotional banners, and social assets.',
    icon: 'Palette',
    project_count: 1
  },
  {
    id: 'cat-5',
    name: 'Artificial Intelligence',
    slug: 'artificial-intelligence',
    description: 'LLM integrations, AI agents, OpenAI API apps, and prompt engineering.',
    icon: 'Bot',
    project_count: 1
  },
  {
    id: 'cat-6',
    name: 'Machine Learning',
    slug: 'machine-learning',
    description: 'Predictive models, computer vision, PyTorch, scikit-learn, and neural networks.',
    icon: 'Cpu',
    project_count: 1
  },
  {
    id: 'cat-7',
    name: 'Data Science',
    slug: 'data-science',
    description: 'Exploratory data analysis, statistical modeling, pandas, and data pipelines.',
    icon: 'Database',
    project_count: 1
  },
  {
    id: 'cat-8',
    name: 'Data Analytics',
    slug: 'data-analytics',
    description: 'Business dashboards, SQL querying, PowerBI, Tableau, and revenue metric tracking.',
    icon: 'BarChart2',
    project_count: 1
  },
  {
    id: 'cat-9',
    name: 'Digital Marketing',
    slug: 'digital-marketing',
    description: 'SEO growth strategies, social media campaigns, Google Ads, and outreach.',
    icon: 'TrendingUp',
    project_count: 1
  },
  {
    id: 'cat-10',
    name: 'Content Writing',
    slug: 'content-writing',
    description: 'Technical documentation, blog articles, SEO copywriting, and newsletters.',
    icon: 'Feather',
    project_count: 1
  },
  {
    id: 'cat-11',
    name: 'Video Editing',
    slug: 'video-editing',
    description: 'YouTube video production, TikTok/Reels motion effects, and sound design.',
    icon: 'Video',
    project_count: 1
  },
  {
    id: 'cat-12',
    name: 'Software Development',
    slug: 'software-development',
    description: 'Desktop utilities, automation scripts, CLI tools, and system integrations.',
    icon: 'Terminal',
    project_count: 1
  },
  {
    id: 'cat-13',
    name: 'Java Development',
    slug: 'java-development',
    description: 'Enterprise Spring Boot microservices, backend APIs, and object-oriented architectures.',
    icon: 'Coffee',
    project_count: 1
  },
  {
    id: 'cat-14',
    name: 'Python Development',
    slug: 'python-development',
    description: 'Django, FastAPI, web scrapers, data processing scripts, and automation bots.',
    icon: 'Binary',
    project_count: 1
  },
  {
    id: 'cat-15',
    name: 'Cloud Computing',
    slug: 'cloud-computing',
    description: 'AWS, Google Cloud, Docker containerization, Kubernetes, and serverless hosting.',
    icon: 'Cloud',
    project_count: 1
  },
  {
    id: 'cat-16',
    name: 'Cybersecurity',
    slug: 'cybersecurity',
    description: 'Vulnerability assessments, code audits, penetration testing, and security hardening.',
    icon: 'Shield',
    project_count: 1
  },
  {
    id: 'cat-17',
    name: 'Business Services',
    slug: 'business-services',
    description: 'Investor pitch decks, financial models, market validation, and business plans.',
    icon: 'Briefcase',
    project_count: 1
  },
  {
    id: 'cat-18',
    name: 'Photography',
    slug: 'photography',
    description: 'Product photography, photo retouching, campus events, and visual styling.',
    icon: 'Camera',
    project_count: 1
  }
];

export function sortCategories(list) {
  const numFromId = (id) => {
    const match = String(id || '').match(/(\d+)$/);
    return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
  };
  return [...(list || [])].sort((a, b) => numFromId(a.id) - numFromId(b.id));
}
