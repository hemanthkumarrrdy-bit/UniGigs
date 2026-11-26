import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ThreeHeroCanvas from '../components/ThreeHeroCanvas';
import ThreeTiltCard from '../components/ThreeTiltCard';
import {
  Search,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Star,
  DollarSign,
  GraduationCap,
  Code,
  Smartphone,
  Layout,
  Palette,
  BarChart2,
  Cpu,
  Feather,
  Video,
  Terminal,
  Briefcase,
  ChevronRight,
  ChevronDown,
  Layers,
  Zap,
  Award
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [topFreelancers, setTopFreelancers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // FAQ Accordion state
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/projects/featured').catch(() => ({ data: { projects: [] } })),
      api.get('/freelancers/top-rated').catch(() => ({ data: { freelancers: [] } })),
      api.get('/categories').catch(() => ({ data: { categories: [] } }))
    ]).then(([projRes, freeRes, catRes]) => {
      setFeaturedProjects(projRes.data.projects || []);
      setTopFreelancers(freeRes.data.freelancers || []);
      setCategories(catRes.data.categories || []);
      setLoading(false);
    });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    let url = `/gigs?search=${encodeURIComponent(searchQuery)}`;
    if (selectedCategory) url += `&category=${selectedCategory}`;
    navigate(url);
  };

  const categoryIcons = {
    'cat-1': Code,
    'cat-2': Smartphone,
    'cat-3': Layout,
    'cat-4': Palette,
    'cat-5': BarChart2,
    'cat-6': Cpu,
    'cat-7': Feather,
    'cat-8': TrendingUp,
    'cat-9': Video,
    'cat-10': Terminal,
    'cat-11': Briefcase,
    'cat-12': Layers
  };

  const faqs = [
    {
      q: 'How does UniGigs empower college students and beginner freelancers?',
      a: 'UniGigs is specifically built for university students and early-career talent. You can showcase academic coursework, college credentials, GitHub repos, and Figma designs. Clients specifically post student-friendly projects ranging from small bug fixes and design mockups to end-to-end full stack web applications.'
    },
    {
      q: 'How does project payment protection work?',
      a: 'When a client hires a freelancer, payment is deposited upfront into project contract escrow. Funds are securely locked until project deliverables or milestones are completed by the freelancer and approved by the client.'
    },
    {
      q: 'Can businesses hire university teams or individual students?',
      a: 'Yes! Businesses can post project requirements for individuals or multi-student teams, review verified student credentials and portfolios, and interview candidates in real time.'
    },
    {
      q: 'What are the platform commission fees?',
      a: 'UniGigs charges a student-friendly 5% commission on completed projects, ensuring students keep 95% of their hard-earned income to fund their tuition, living expenses, or startup ventures.'
    }
  ];

  return (
    <div className="space-y-20 lg:space-y-28 pb-20">
      
      {/* 1. HERO SECTION WITH CRIMSON RED & DEEP WINE GRADIENT + 3D INTERACTION */}
      <section className="relative pt-12 pb-16 lg:py-20 overflow-hidden bg-gradient-to-br from-[#A4002B] via-[#64001D] to-[#450014] text-white rounded-3xl mx-3 sm:mx-6 lg:mx-8 shadow-2xl border border-[#D5B1A0]/20">
        {/* Decorative background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-gradient-to-tr from-[#A4002B]/30 via-[#D5B1A0]/15 to-[#450014]/20 blur-[120px] rounded-full -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column: Heading, Value Prop & CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#D5B1A0]/40 text-[#FAF5F2] text-xs font-semibold shadow-sm animate-pulse">
                <Sparkles className="w-4 h-4 text-[#D5B1A0]" />
                The Premier Student & Freelance Marketplace
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
                Turn Your Skills Into Opportunities.
              </h1>
              
              <p className="text-base sm:text-lg text-[#D5B1A0] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Connect with verified clients, showcase academic portfolios, apply for high-value freelance projects, and turn your college knowledge into real-world earnings.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/gigs"
                  className="px-6 py-3.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm sm:text-base border border-[#FAF5F2]/25 shadow-lg shadow-black/25 transition-all hover:scale-105 flex items-center gap-2"
                >
                  Explore Opportunities
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/freelancers"
                  className="px-6 py-3.5 rounded-xl bg-[#D5B1A0] hover:bg-[#E9D3C9] text-[#450014] font-semibold text-sm sm:text-base shadow-md transition-all hover:scale-105 flex items-center gap-2"
                >
                  Hire Freelancers
                </Link>
              </div>
            </div>

            {/* Right Column: 3D WebGL Interactive Core Canvas */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="w-full max-w-[420px] aspect-square relative rounded-3xl p-3 bg-gradient-to-b from-white/10 via-transparent to-[#D5B1A0]/10 border border-[#D5B1A0]/30 backdrop-blur-sm shadow-2xl">
                <ThreeHeroCanvas />
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#450014]/90 backdrop-blur-md border border-[#D5B1A0]/30 text-[11px] font-medium text-[#FAF5F2] flex items-center gap-1.5 shadow-md pointer-events-none">
                  <Sparkles className="w-3 h-3 text-[#D5B1A0]" />
                  Interactive 3D Universe • Move cursor to orbit
                </div>
              </div>
            </div>

          </div>

          {/* Search Box */}
          <div className="max-w-4xl mx-auto pt-10">
            <form
              onSubmit={handleSearch}
              className="bg-white dark:bg-[#30121B] p-2 sm:p-3 rounded-2xl shadow-xl shadow-black/20 border border-[#E8DAD5] dark:border-[#450014] flex flex-col sm:flex-row items-center gap-2"
            >
              <div className="flex-1 flex items-center gap-2 w-full px-3">
                <Search className="w-5 h-5 text-[#756A6D] flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search projects by skills, title, or keywords (e.g. React, Figma, Python)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-0 text-sm focus:ring-0 focus:outline-none text-[#292126] dark:text-white placeholder-[#756A6D]"
                />
              </div>

              <div className="h-6 w-px bg-[#E8DAD5] dark:bg-[#450014] hidden sm:block" />

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full sm:w-44 bg-transparent border-0 text-xs sm:text-sm text-[#292126] dark:text-[#D5B1A0] focus:ring-0 cursor-pointer"
              >
                <option value="" className="text-[#292126] dark:bg-[#30121B]">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug} className="text-[#292126] dark:bg-[#30121B] dark:text-white">
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-medium text-sm transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-[#FAF5F2]/80">
              <span className="font-semibold text-white">Popular:</span>
              <Link to="/gigs?search=React" className="text-[#D5B1A0] hover:text-white underline">React</Link>
              <span>•</span>
              <Link to="/gigs?search=Figma" className="text-[#D5B1A0] hover:text-white underline">Figma</Link>
              <span>•</span>
              <Link to="/gigs?search=Python" className="text-[#D5B1A0] hover:text-white underline">Python AI</Link>
              <span>•</span>
              <Link to="/gigs?search=Tailwind" className="text-[#D5B1A0] hover:text-white underline">Tailwind CSS</Link>
              <span>•</span>
              <Link to="/gigs?search=Content" className="text-[#D5B1A0] hover:text-white underline">Technical Writing</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#292126] dark:text-white">
              Explore Popular Categories
            </h2>
            <p className="text-[#756A6D] dark:text-[#D5B1A0] text-sm mt-1">
              Find gigs tailored to every discipline and skill level
            </p>
          </div>
          <Link
            to="/gigs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#A4002B] dark:text-[#D5B1A0] hover:gap-2 transition-all"
          >
            View all categories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.slice(0, 8).map((cat) => {
            const Icon = categoryIcons[cat.id] || Code;
            return (
              <ThreeTiltCard key={cat.id} className="rounded-2xl">
                <Link
                  to={`/gigs?category=${cat.slug}`}
                  className="block p-5 h-full rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] hover:border-[#D5B1A0] hover:shadow-lg transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#A4002B] group-hover:text-white transition-all">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-[#292126] dark:text-white text-base mt-4 group-hover:text-[#A4002B] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] mt-1 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </Link>
              </ThreeTiltCard>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED PROJECTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9D3C9]/40 text-[#A4002B] text-xs font-semibold mb-2">
              <Zap className="w-3.5 h-3.5" />
              Verified Escrow Projects
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#292126] dark:text-white">
              Featured Opportunities
            </h2>
          </div>
          <Link
            to="/gigs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#A4002B] dark:text-[#D5B1A0] hover:gap-2 transition-all"
          >
            Explore all {featuredProjects.length}+ gigs
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-white dark:bg-[#30121B] rounded-2xl border border-[#E8DAD5] dark:border-[#450014] p-6 flex flex-col justify-between hover:shadow-xl hover:shadow-black/5 hover:-translate-y-1 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#756A6D]">
                  <span className="px-2.5 py-1 rounded-full bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#64001D] dark:text-[#D5B1A0] font-medium border border-[#E8DAD5] dark:border-[#450014]">
                    {project.category?.name || 'Development'}
                  </span>
                  <span className="flex items-center gap-1 text-[#258451] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Budget
                  </span>
                </div>

                <Link to={`/gigs/${project.id}`} className="block group">
                  <h3 className="font-bold text-[#A4002B] text-lg group-hover:underline transition-colors line-clamp-2">
                    {project.title}
                  </h3>
                </Link>

                <p className="text-xs text-[#292126] dark:text-[#FAF5F2] line-clamp-3 leading-relaxed">
                  {project.description}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.skills?.slice(0, 3).map((sk) => (
                    <span
                      key={sk.id}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] font-medium border border-[#E8DAD5] dark:border-[#450014]"
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Card Meta */}
              <div className="pt-5 mt-5 border-t border-[#E8DAD5] dark:border-[#450014] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#756A6D] uppercase tracking-wider block">Budget</span>
                  <span className="text-lg font-extrabold text-[#A4002B]">
                    ${project.budget}
                  </span>
                </div>
                <Link
                  to={`/gigs/${project.id}`}
                  className="px-4 py-2 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white text-xs font-semibold shadow-sm transition-all"
                >
                  Apply Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. TOP-RATED STUDENT FREELANCERS */}
      <section className="bg-slate-100/70 dark:bg-slate-800/40 py-16 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Meet Top-Rated University Talent
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
              Verified university students and emerging professionals delivering exceptional work
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topFreelancers.map((freelancer) => (
              <div
                key={freelancer.id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 p-6 flex flex-col items-center text-center hover:shadow-xl transition-all"
              >
                <div className="relative">
                  <img
                    src={freelancer.user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=Freelancer'}
                    alt={freelancer.user?.full_name}
                    className="w-20 h-20 rounded-full object-cover ring-4 ring-primary-500/20"
                  />
                  <span className="absolute bottom-0 right-0 p-1 bg-emerald-500 rounded-full text-white ring-2 ring-white dark:ring-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white text-base mt-4">
                  {freelancer.user?.full_name}
                </h3>

                <p className="text-xs text-primary-600 dark:text-primary-400 font-medium flex items-center gap-1 mt-1">
                  <GraduationCap className="w-3.5 h-3.5" />
                  {freelancer.college ? freelancer.college.split(',')[0] : 'University Student'}
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                  {freelancer.headline}
                </p>

                {/* Rating & Stats */}
                <div className="flex items-center gap-3 my-4 text-xs">
                  <span className="flex items-center gap-1 font-bold text-amber-500">
                    <Star className="w-4 h-4 fill-amber-400" />
                    {freelancer.average_rating || 5.0}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    {freelancer.completed_projects_count} completed
                  </span>
                </div>

                <Link
                  to={`/freelancers/${freelancer.user_id}`}
                  className="w-full py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-primary-600 hover:text-white hover:border-primary-600 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all"
                >
                  View Profile & Portfolio
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW UNIGIGS WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-semibold mb-2 border border-[#E8DAD5] dark:border-[#450014]">
            Seamless Workflow
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-[#292126] dark:text-white">
            How UniGigs Works
          </h2>
          <p className="text-[#756A6D] dark:text-[#D5B1A0] text-sm mt-2">
            From registration to escrow payout, your journey is transparent and secure
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 relative">
          {[
            { step: '01', title: 'Create Account', desc: 'Sign up as a student freelancer or client in seconds.' },
            { step: '02', title: 'Build Profile', desc: 'Add university credentials, verified skills, and portfolio work.' },
            { step: '03', title: 'Find Gigs', desc: 'Browse curated projects matching your skill set.' },
            { step: '04', title: 'Submit Proposal', desc: 'Draft professional proposals with our AI assistant.' },
            { step: '05', title: 'Complete Work', desc: 'Track milestones and submit work deliverables.' },
            { step: '06', title: 'Get Paid', desc: 'Receive secure payouts directly into your earnings.' }
          ].map((item, idx) => (
            <ThreeTiltCard key={idx} className="rounded-2xl">
              <div
                className="p-5 h-full rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] relative hover:shadow-lg hover:border-[#D5B1A0] transition-all text-center flex flex-col items-center"
              >
                <div className="w-10 h-10 rounded-full bg-[#A4002B] text-white font-extrabold text-sm flex items-center justify-center mb-3 shadow-md shadow-[#A4002B]/20">
                  {item.step}
                </div>
                <h3 className="font-bold text-[#292126] dark:text-white text-sm mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </ThreeTiltCard>
          ))}
        </div>
      </section>

      {/* 6. TESTIMONIALS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014]">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="px-3 py-1 rounded-full bg-[#D5B1A0]/30 text-[#A4002B] text-xs font-semibold tracking-wide uppercase border border-[#E8DAD5] dark:border-[#450014]">
              Client & Student Voices
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#292126] dark:text-white mt-2">
              Loved by Students and Fast-Growing Startups
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote: "UniGigs let me fund my senior tuition entirely by taking on React and Tailwind freelance projects between classes. The escrow security is unbeatable.",
                author: "Rohan V.",
                role: "Computer Science Senior",
                university: "Georgia Tech",
                rating: 5,
              },
              {
                quote: "We hired two Stanford design students to rebuild our mobile app UX. The delivery speed was incredible and the student-friendly platform fee made it a no-brainer.",
                author: "Sarah Jenkins",
                role: "Founder & CTO",
                university: "CloudScale Inc.",
                rating: 5,
              },
              {
                quote: "I created my portfolio on UniGigs with real coursework and got hired within 3 days. Clients actually value college knowledge here.",
                author: "Amina K.",
                role: "Data Science Student",
                university: "UT Austin",
                rating: 5,
              }
            ].map((t, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#A4002B] mb-3">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#A4002B]" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-[#292126] dark:text-[#FAF5F2] leading-relaxed italic">
                    "{t.quote}"
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-[#E8DAD5] dark:border-[#450014]">
                  <p className="font-bold text-[#A4002B] text-sm">{t.author}</p>
                  <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0]">{t.role} • {t.university}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. BENEFITS FOR STUDENTS & BUSINESSES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* For Students */}
          <div className="p-8 rounded-3xl bg-gradient-to-br from-[#A4002B] via-[#64001D] to-[#450014] text-white shadow-xl relative overflow-hidden border border-[#D5B1A0]/20">
            <div className="relative z-10 space-y-5">
              <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-semibold tracking-wide uppercase text-[#FAF5F2]">
                For College Students
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Launch Your Career Before You Graduate
              </h3>
              <ul className="space-y-3 text-sm text-[#D5B1A0]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                  <span>Build a proven portfolio with actual client reviews and verified deliverables.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                  <span>Earn money on your own schedule around classes and exams.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
                  <span>Low 5% platform fee — you keep 95% of your earnings.</span>
                </li>
              </ul>
              <Link
                to="/register?role=freelancer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#A4002B] font-semibold text-sm hover:bg-[#FAF5F2] transition-colors shadow-md"
              >
                Join as Student Freelancer
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* For Businesses */}
          <div className="p-8 rounded-3xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] text-[#292126] dark:text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10 space-y-5">
              <span className="px-3 py-1 rounded-full bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] text-xs font-semibold tracking-wide uppercase border border-[#E8DAD5] dark:border-[#450014]">
                For Businesses & Startups
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                High-Quality Digital Services at Student-Friendly Rates
              </h3>
              <ul className="space-y-3 text-sm text-[#756A6D] dark:text-[#D5B1A0]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#258451] flex-shrink-0 mt-0.5" />
                  <span>Tap into hungry, highly-motivated students from top engineering & design schools.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#258451] flex-shrink-0 mt-0.5" />
                  <span>Escrow-protected payments: only release funds when you approve milestone work.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#258451] flex-shrink-0 mt-0.5" />
                  <span>Fast turnaround times with dedicated direct chat and file sharing.</span>
                </li>
              </ul>
              <Link
                to="/register?role=client"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm transition-colors shadow-md"
              >
                Post a Project Today
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Everything you need to know about working on UniGigs
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-slate-900 dark:text-white text-sm sm:text-base hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 transition-transform duration-200 flex-shrink-0 ${
                    openFaq === idx ? 'rotate-180 text-primary-500' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-700/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 8. CALL TO ACTION FOOTER BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#A4002B] via-[#64001D] to-[#450014] text-white text-center space-y-6 shadow-2xl border border-[#D5B1A0]/20">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Turn Your Skills into Opportunities?
          </h2>
          <p className="max-w-2xl mx-auto text-[#D5B1A0] text-base leading-relaxed">
            Join thousands of university freelancers and businesses thriving on UniGigs today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-white text-[#A4002B] hover:bg-[#FAF5F2] font-bold text-sm shadow-md transition-all hover:scale-105"
            >
              Get Started for Free
            </Link>
            <Link
              to="/how-it-works"
              className="px-6 py-3 rounded-xl bg-[#D5B1A0] hover:bg-[#E9D3C9] text-[#450014] font-semibold text-sm transition-all shadow-md"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
