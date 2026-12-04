import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { DEFAULT_CATEGORIES } from '../constants/categories';
import {
  Search,
  DollarSign,
  Clock,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  SlidersHorizontal,
  X,
  Sparkles,
  Layers,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  Briefcase
} from 'lucide-react';

export default function ExploreGigsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL-derived values
  const urlCategory = searchParams.get('category') || 'all';
  const urlSearch = searchParams.get('search') || '';
  const urlSkill = searchParams.get('skill') || '';
  const urlExperience = searchParams.get('experience_level') || 'all';
  const urlMinBudget = searchParams.get('min_budget') || '';
  const urlMaxBudget = searchParams.get('max_budget') || '';
  const urlSort = searchParams.get('sort') || 'latest';
  const urlPage = parseInt(searchParams.get('page')) || 1;

  // Filter states
  const [search, setSearch] = useState(urlSearch);
  const [category, setCategory] = useState(urlCategory);
  const [skill, setSkill] = useState(urlSkill);
  const [experienceLevel, setExperienceLevel] = useState(urlExperience);
  const [minBudget, setMinBudget] = useState(urlMinBudget);
  const [maxBudget, setMaxBudget] = useState(urlMaxBudget);
  const [sort, setSort] = useState(urlSort);
  const [page, setPage] = useState(urlPage);

  // Data states
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [skillsList, setSkillsList] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync state whenever URL searchParams change (handles back/forward & category clicks)
  useEffect(() => {
    setCategory(urlCategory);
    setSearch(urlSearch);
    setSkill(urlSkill);
    setExperienceLevel(urlExperience);
    setMinBudget(urlMinBudget);
    setMaxBudget(urlMaxBudget);
    setSort(urlSort);
    setPage(urlPage);
  }, [urlCategory, urlSearch, urlSkill, urlExperience, urlMinBudget, urlMaxBudget, urlSort, urlPage]);

  // Load categories and skills on mount
  useEffect(() => {
    Promise.all([
      api.get('/categories').catch(() => ({ data: { categories: DEFAULT_CATEGORIES } })),
      api.get('/skills').catch(() => ({ data: { skills: [] } }))
    ]).then(([catRes, skillRes]) => {
      const fetchedCats = catRes.data.categories;
      setCategories(Array.isArray(fetchedCats) && fetchedCats.length > 0 ? fetchedCats : DEFAULT_CATEGORIES);
      setSkillsList(skillRes.data.skills || []);
    });
  }, []);

  // Fetch projects whenever URL parameters change
  useEffect(() => {
    fetchProjects();
  }, [category, search, skill, experienceLevel, minBudget, maxBudget, sort, page]);

  const fetchProjects = () => {
    setLoading(true);
    setError(null);

    const queryParams = new URLSearchParams();
    if (search) queryParams.set('search', search);
    if (category && category !== 'all') queryParams.set('category', category);
    if (skill) queryParams.set('skill', skill);
    if (experienceLevel && experienceLevel !== 'all') queryParams.set('experience_level', experienceLevel);
    if (minBudget) queryParams.set('min_budget', minBudget);
    if (maxBudget) queryParams.set('max_budget', maxBudget);
    if (sort) queryParams.set('sort', sort);
    queryParams.set('page', page);

    api.get(`/projects?${queryParams.toString()}`)
      .then((res) => {
        if (res.data.success) {
          setProjects(res.data.projects || []);
          setTotal(res.data.total || 0);
          setTotalPages(res.data.totalPages || 1);
        } else {
          setError(res.data.message || 'Failed to fetch gigs.');
        }
      })
      .catch((err) => {
        console.error('Projects fetch error:', err);
        setError('Unable to load projects. Please verify your connection or try again.');
      })
      .finally(() => setLoading(false));
  };

  // Helper to push updated filter states to URL
  const updateUrlFilters = (newFilters) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([key, val]) => {
      if (!val || val === 'all' || val === '') {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    setSearchParams(params);
  };

  const handleSelectCategory = (newCatSlug) => {
    setCategory(newCatSlug);
    setPage(1);
    updateUrlFilters({ category: newCatSlug, page: 1 });
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('all');
    setSkill('');
    setExperienceLevel('all');
    setMinBudget('');
    setMaxBudget('');
    setSort('latest');
    setPage(1);
    setSearchParams({});
  };

  const activeCategoryObj = useMemo(() => {
    if (!category || category === 'all') return null;
    return categories.find(
      c => c.slug.toLowerCase() === category.toLowerCase() ||
           c.id.toLowerCase() === category.toLowerCase() ||
           c.name.toLowerCase() === category.toLowerCase()
    );
  }, [category, categories]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      
      {/* 1. BREADCRUMB NAVIGATION */}
      <nav className="flex items-center gap-2 text-xs text-[#756A6D] dark:text-[#D5B1A0] mb-5">
        <Link to="/" className="hover:text-[#A4002B] dark:hover:text-white transition-colors">
          Home
        </Link>
        <span>/</span>
        <button
          onClick={() => handleSelectCategory('all')}
          className={`hover:text-[#A4002B] dark:hover:text-white transition-colors ${
            !activeCategoryObj ? 'font-bold text-[#A4002B] dark:text-white' : ''
          }`}
        >
          Explore Gigs
        </button>
        {activeCategoryObj && (
          <>
            <span>/</span>
            <span className="font-bold text-[#A4002B] dark:text-white">
              {activeCategoryObj.name}
            </span>
          </>
        )}
      </nav>

      {/* 2. DYNAMIC HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#292126] dark:text-white">
              {activeCategoryObj ? `${activeCategoryObj.name} Projects` : 'Explore Opportunities'}
            </h1>
            {activeCategoryObj && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#A4002B] text-white">
                Filtered
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#756A6D] dark:text-[#D5B1A0] mt-1">
            {activeCategoryObj
              ? `Displaying open gigs matching ${activeCategoryObj.name} • ${total} projects found`
              : `Browse ${total} verified freelance opportunities across all university disciplines`}
          </p>
        </div>

        {/* Sort & Mobile Filter Trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] text-xs font-semibold text-[#292126] dark:text-[#FAF5F2]"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
            Filter Gigs
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#756A6D] dark:text-[#D5B1A0] font-medium hidden sm:inline">
              Sort by:
            </span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
                updateUrlFilters({ sort: e.target.value, page: 1 });
              }}
              className="px-3 py-2 rounded-xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] text-xs font-medium text-[#292126] dark:text-[#FAF5F2] focus:ring-2 focus:ring-[#A4002B] focus:outline-none"
            >
              <option value="latest">Newest First</option>
              <option value="budget-high">Budget: High to Low</option>
              <option value="budget-low">Budget: Low to High</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. QUICK HORIZONTAL CATEGORY PILL BAR */}
      <div className="mb-8 pb-2 overflow-x-auto flex items-center gap-2 scrollbar-none">
        <button
          onClick={() => handleSelectCategory('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
            !activeCategoryObj
              ? 'bg-[#A4002B] text-white shadow-[#A4002B]/20'
              : 'bg-white dark:bg-[#30121B] text-[#756A6D] dark:text-[#D5B1A0] border border-[#E8DAD5] dark:border-[#450014] hover:border-[#A4002B]'
          }`}
        >
          All Categories
        </button>

        {categories.map((cat) => {
          const isActive = activeCategoryObj?.id === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleSelectCategory(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm flex items-center gap-1.5 ${
                isActive
                  ? 'bg-[#A4002B] text-white shadow-[#A4002B]/20'
                  : 'bg-white dark:bg-[#30121B] text-[#756A6D] dark:text-[#D5B1A0] border border-[#E8DAD5] dark:border-[#450014] hover:border-[#A4002B]'
              }`}
            >
              <span>{cat.name}</span>
              {cat.project_count !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0]'
                }`}>
                  {cat.project_count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Category Filter Chip (if selected) */}
      {activeCategoryObj && (
        <div className="flex items-center gap-2 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9D3C9]/60 dark:bg-[#450014] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-semibold border border-[#E8DAD5] dark:border-[#450014]">
            <span>Category: {activeCategoryObj.name}</span>
            <button
              onClick={() => handleSelectCategory('all')}
              title="Remove category filter"
              className="p-0.5 rounded-full hover:bg-[#A4002B] hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            onClick={clearFilters}
            className="text-xs text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white underline"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* 4. MAIN CONTENT: SIDEBAR + PROJECT CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Filter Sidebar */}
        <aside
          className={`lg:block ${
            mobileFilterOpen ? 'fixed inset-0 z-50 bg-[#FAF5F2] dark:bg-[#1D0B11] p-6 overflow-y-auto' : 'hidden'
          }`}
        >
          {mobileFilterOpen && (
            <div className="flex items-center justify-between pb-4 border-b border-[#E8DAD5] dark:border-[#450014] mb-6 lg:hidden">
              <span className="font-bold text-lg text-[#292126] dark:text-white">Filter Gigs</span>
              <button onClick={() => setMobileFilterOpen(false)} className="p-1 text-[#756A6D] dark:text-[#D5B1A0]">
                <X className="w-6 h-6" />
              </button>
            </div>
          )}

          <div className="bg-white dark:bg-[#30121B] rounded-2xl border border-[#E8DAD5] dark:border-[#450014] p-5 space-y-6 shadow-sm">
            
            {/* Keyword Search */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#292126] dark:text-[#FAF5F2] block mb-2">
                Keyword Search
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="e.g. React, Figma, Python..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                    updateUrlFilters({ search: e.target.value, page: 1 });
                  }}
                  className="w-full pl-9 pr-3 py-2 bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:ring-2 focus:ring-[#A4002B] focus:outline-none"
                />
              </div>
            </div>

            {/* Category Dropdown */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#292126] dark:text-[#FAF5F2] block mb-2">
                Discipline / Category
              </label>
              <select
                value={category}
                onChange={(e) => handleSelectCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:ring-2 focus:ring-[#A4002B] focus:outline-none cursor-pointer"
              >
                <option value="all">All 18 Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name} {c.project_count !== undefined ? `(${c.project_count})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience Level */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#292126] dark:text-[#FAF5F2] block mb-2">
                Experience Level
              </label>
              <div className="space-y-1.5 text-xs text-[#292126] dark:text-[#D5B1A0]">
                {['all', 'beginner', 'intermediate', 'expert'].map((lvl) => (
                  <label key={lvl} className="flex items-center gap-2 cursor-pointer capitalize">
                    <input
                      type="radio"
                      name="experience_level"
                      checked={experienceLevel === lvl}
                      onChange={() => {
                        setExperienceLevel(lvl);
                        setPage(1);
                        updateUrlFilters({ experience_level: lvl, page: 1 });
                      }}
                      className="accent-[#A4002B]"
                    />
                    {lvl === 'all' ? 'All Experience Levels' : lvl}
                  </label>
                ))}
              </div>
            </div>

            {/* Budget Range */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#292126] dark:text-[#FAF5F2] block mb-2">
                Budget Range (USD $)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ($)"
                  value={minBudget}
                  onChange={(e) => {
                    setMinBudget(e.target.value);
                    setPage(1);
                    updateUrlFilters({ min_budget: e.target.value, page: 1 });
                  }}
                  className="w-full px-3 py-2 bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#A4002B]"
                />
                <input
                  type="number"
                  placeholder="Max ($)"
                  value={maxBudget}
                  onChange={(e) => {
                    setMaxBudget(e.target.value);
                    setPage(1);
                    updateUrlFilters({ max_budget: e.target.value, page: 1 });
                  }}
                  className="w-full px-3 py-2 bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#A4002B]"
                />
              </div>
            </div>

            {/* Reset Filters Button */}
            <button
              onClick={clearFilters}
              className="w-full py-2.5 rounded-xl border border-[#A4002B] dark:border-[#D5B1A0] text-xs font-bold text-[#A4002B] dark:text-[#FAF5F2] hover:bg-[#A4002B] hover:text-white dark:hover:bg-[#A4002B] dark:hover:border-[#A4002B] transition-all flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All Filters
            </button>
          </div>
        </aside>

        {/* Right Projects Listing */}
        <div className="lg:col-span-3 space-y-5">
          
          {/* Error Banner */}
          {error && (
            <div className="p-4 rounded-2xl bg-[#C62828]/15 border border-[#C62828]/30 text-[#C62828] dark:text-rose-300 text-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#C62828] dark:text-rose-400" />
                <span>{error}</span>
              </div>
              <button
                onClick={fetchProjects}
                className="px-3 py-1 rounded-lg bg-[#A4002B] text-white text-xs font-semibold"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading Skeletons */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-44 bg-white dark:bg-[#30121B] rounded-2xl border border-[#E8DAD5] dark:border-[#450014] animate-pulse p-6 space-y-4"
                >
                  <div className="h-4 w-1/4 bg-[#FAF5F2] dark:bg-[#1D0B11] rounded" />
                  <div className="h-6 w-3/4 bg-[#FAF5F2] dark:bg-[#1D0B11] rounded" />
                  <div className="h-12 w-full bg-[#FAF5F2] dark:bg-[#1D0B11] rounded" />
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            /* Proper Empty State */
            <div className="bg-white dark:bg-[#30121B] rounded-2xl border border-[#E8DAD5] dark:border-[#450014] p-12 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] flex items-center justify-center border border-[#E8DAD5] dark:border-[#450014]">
                <Briefcase className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-[#292126] dark:text-white">
                  No gigs found in {activeCategoryObj ? activeCategoryObj.name : 'this search'}
                </h3>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] max-w-md mx-auto">
                  {activeCategoryObj
                    ? `Be the first to post a freelance project under ${activeCategoryObj.name}, or explore gigs across other categories.`
                    : 'Try widening your budget range, resetting keywords, or clearing category filters.'}
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={clearFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white text-xs font-bold transition-all shadow-sm"
                >
                  View All Available Gigs
                </button>
                <Link
                  to="/client/post-project"
                  className="px-5 py-2.5 rounded-xl bg-[#D5B1A0] hover:bg-[#E9D3C9] text-[#450014] text-xs font-bold transition-all shadow-sm"
                >
                  Post a Project
                </Link>
              </div>
            </div>
          ) : (
            /* Project Cards */
            projects.map((project) => (
              <div
                key={project.id}
                className="bg-white dark:bg-[#30121B] rounded-2xl border border-[#E8DAD5] dark:border-[#450014] p-6 hover:shadow-xl hover:border-[#A4002B] dark:hover:border-[#D5B1A0] transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Category, Duration & Proposals Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#E9D3C9]/70 dark:bg-[#450014] text-[#64001D] dark:text-[#D5B1A0] font-bold border border-[#E8DAD5] dark:border-[#450014]">
                        {project.category?.name || 'General Project'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#258451]/10 text-[#258451] border border-[#258451]/20">
                        {project.status || 'Open'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#756A6D] dark:text-[#D5B1A0] capitalize">
                        {project.experience_level || 'All levels'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#756A6D] dark:text-[#D5B1A0]">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {project.project_duration || 'Flexible'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Rolling'}
                      </span>
                    </div>
                  </div>

                  {/* Title */}
                  <Link to={`/gigs/${project.id}`} className="block group">
                    <h2 className="text-lg sm:text-xl font-bold text-[#A4002B] dark:text-white group-hover:text-[#450014] dark:group-hover:text-[#D5B1A0] group-hover:underline transition-colors">
                      {project.title}
                    </h2>
                  </Link>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-[#292126] dark:text-[#FAF5F2] line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>

                  {/* Skills Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.skills?.map((sk) => (
                      <span
                        key={sk.id}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] font-medium border border-[#E8DAD5] dark:border-[#450014]"
                      >
                        {sk.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Meta: Budget, Client Info, Actions */}
                <div className="pt-4 mt-5 border-t border-[#E8DAD5] dark:border-[#450014] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-5">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-[#756A6D] dark:text-[#D5B1A0] block font-bold">
                        Budget
                      </span>
                      <span className="text-lg font-black text-[#A4002B] dark:text-white">
                        ${project.budget}
                      </span>
                    </div>

                    <div className="text-xs text-[#756A6D] dark:text-[#D5B1A0] border-l border-[#E8DAD5] dark:border-[#450014] pl-4">
                      <span className="block text-[10px] uppercase font-bold text-[#756A6D] dark:text-[#D5B1A0]">Client</span>
                      <span className="font-semibold text-[#292126] dark:text-white">
                        {project.client?.company_name || project.client?.full_name || 'Verified Business'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Link
                      to={`/gigs/${project.id}`}
                      className="px-4 py-2 rounded-xl border border-[#A4002B] text-[#A4002B] dark:text-[#D5B1A0] hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11] text-xs font-bold transition-all"
                    >
                      View Details
                    </Link>
                    <Link
                      to={`/gigs/${project.id}?apply=true`}
                      className="px-4 py-2 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white text-xs font-bold shadow-md shadow-[#A4002B]/20 transition-all flex items-center gap-1.5"
                    >
                      Apply Now
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={page <= 1}
                onClick={() => {
                  const newPage = Math.max(1, page - 1);
                  setPage(newPage);
                  updateUrlFilters({ page: newPage });
                }}
                className="p-2 rounded-xl border border-[#E8DAD5] dark:border-[#450014] disabled:opacity-40 text-[#292126] dark:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-[#292126] dark:text-white">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => {
                  const newPage = Math.min(totalPages, page + 1);
                  setPage(newPage);
                  updateUrlFilters({ page: newPage });
                }}
                className="p-2 rounded-xl border border-[#E8DAD5] dark:border-[#450014] disabled:opacity-40 text-[#292126] dark:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
