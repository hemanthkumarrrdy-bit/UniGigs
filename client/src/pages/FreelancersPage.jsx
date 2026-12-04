import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import {
  Search,
  Star,
  GraduationCap,
  MapPin,
  CheckCircle2,
  DollarSign,
  Briefcase,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

export default function FreelancersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [freelancers, setFreelancers] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [skill, setSkill] = useState(searchParams.get('skill') || '');
  const [experienceLevel, setExperienceLevel] = useState(searchParams.get('experience_level') || 'all');
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get('/skills').then(res => setSkillsList(res.data.skills || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (skill) params.set('skill', skill);
    if (experienceLevel && experienceLevel !== 'all') params.set('experience_level', experienceLevel);
    params.set('sort', sort);
    params.set('page', page);

    api.get(`/freelancers?${params.toString()}`)
      .then((res) => {
        if (res.data.success) {
          setFreelancers(res.data.freelancers || []);
          setTotal(res.data.total || 0);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [search, skill, experienceLevel, sort, page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#292126] dark:text-white">
            Find Student Freelancers
          </h1>
          <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0] mt-1">
            Discover verified university talent and emerging specialists ready to build your next project
          </p>
        </div>

        {/* Search bar */}
        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by name, skill, college..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
            />
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-2 pb-2">
        <button
          onClick={() => setSkill('')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            !skill
              ? 'bg-[#A4002B] text-white shadow-sm'
              : 'bg-white dark:bg-[#30121B] text-[#756A6D] dark:text-[#D5B1A0] border border-[#E8DAD5] dark:border-[#450014] hover:border-[#A4002B]'
          }`}
        >
          All Skills
        </button>
        {skillsList.slice(0, 10).map((s) => (
          <button
            key={s.id}
            onClick={() => setSkill(s.name)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              skill === s.name
                ? 'bg-[#A4002B] text-white shadow-sm'
                : 'bg-white dark:bg-[#30121B] text-[#756A6D] dark:text-[#D5B1A0] border border-[#E8DAD5] dark:border-[#450014] hover:border-[#A4002B]'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Freelancers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-white dark:bg-[#30121B] rounded-2xl border border-[#E8DAD5] dark:border-[#450014] animate-pulse" />
          ))}
        </div>
      ) : freelancers.length === 0 ? (
        <div className="bg-white dark:bg-[#30121B] rounded-2xl border border-[#E8DAD5] dark:border-[#450014] p-12 text-center space-y-3">
          <p className="font-bold text-[#292126] dark:text-white">No freelancers found</p>
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">Try modifying your skill filter or search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {freelancers.map((freelancer) => (
            <div
              key={freelancer.id}
              className="bg-white dark:bg-[#30121B] rounded-2xl border border-[#E8DAD5] dark:border-[#450014] p-6 flex flex-col justify-between hover:shadow-xl hover:border-[#D5B1A0] transition-all"
            >
              <div className="space-y-4">
                
                {/* Top Profile Header */}
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <img
                      src={freelancer.user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                      alt={freelancer.user?.full_name}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#A4002B]/30"
                    />
                    <span className="absolute -bottom-1 -right-1 p-0.5 bg-[#258451] rounded-full text-white ring-2 ring-white dark:ring-[#30121B]">
                      <CheckCircle2 className="w-3 h-3" />
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/freelancers/${freelancer.user_id}`}
                      className="font-bold text-[#292126] dark:text-white hover:text-[#A4002B] dark:hover:text-[#D5B1A0] text-base transition-colors truncate block"
                    >
                      {freelancer.user?.full_name}
                    </Link>
                    <p className="text-xs text-[#A4002B] dark:text-[#D5B1A0] font-medium flex items-center gap-1 mt-0.5 truncate">
                      <GraduationCap className="w-3.5 h-3.5 flex-shrink-0" />
                      {freelancer.college ? freelancer.college.split(',')[0] : 'University Student'}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs">
                      <span className="flex items-center gap-0.5 font-bold text-[#D69A32]">
                        <Star className="w-3.5 h-3.5 fill-[#D69A32]" />
                        {freelancer.average_rating || 5.0}
                      </span>
                      <span className="text-[#E8DAD5] dark:text-[#450014]">•</span>
                      <span className="text-[#756A6D] dark:text-[#D5B1A0] font-semibold">
                        ${freelancer.hourly_rate}/hr
                      </span>
                    </div>
                  </div>
                </div>

                {/* Headline & About */}
                <p className="text-xs text-[#292126] dark:text-[#FAF5F2] font-medium line-clamp-2 leading-relaxed">
                  {freelancer.headline}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5">
                  {freelancer.skills?.slice(0, 4).map((sk) => (
                    <span
                      key={sk.id}
                      className="text-[11px] px-2.5 py-0.5 rounded-lg bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] font-medium border border-[#E8DAD5] dark:border-[#450014]"
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>

              </div>

              {/* Bottom Card Action */}
              <div className="pt-4 mt-4 border-t border-[#E8DAD5] dark:border-[#450014] flex items-center justify-between">
                <span className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
                  {freelancer.completed_projects_count || 0} completed projects
                </span>
                <Link
                  to={`/freelancers/${freelancer.user_id}`}
                  className="px-4 py-2 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white text-xs font-semibold shadow-sm transition-all"
                >
                  View Profile
                </Link>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
