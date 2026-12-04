import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  DollarSign,
  FileText,
  Briefcase,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Star,
  FolderKanban,
  Bell,
  AlertCircle
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

export default function FreelancerDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalEarnings: 0,
    inEscrow: 0,
    activeContractsCount: 0,
    completedContractsCount: 0,
    totalApplicationsCount: 0,
    acceptedApplicationsCount: 0,
    pendingApplicationsCount: 0
  });

  const [recommendedGigs, setRecommendedGigs] = useState([]);
  const [activeContracts, setActiveContracts] = useState([]);
  const [profileEvaluation, setProfileEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/payments/stats').catch(() => ({ data: { stats: {} } })),
      api.get('/contracts').catch(() => ({ data: { contracts: [] } })),
      api.get('/applications/my-applications').catch(() => ({ data: { applications: [] } })),
      api.get('/ai/recommend-gigs').catch(() => ({ data: { recommendations: [] } })),
      api.get('/ai/profile-improvements').catch(() => ({ data: { evaluation: null } }))
    ]).then(([payRes, contRes, appRes, aiRes, evalRes]) => {
      const contracts = contRes.data.contracts || [];
      const applications = appRes.data.applications || [];
      const payStats = payRes.data.stats || {};

      setStats({
        totalEarnings: payStats.totalEarned || user?.profile?.total_earnings || 0,
        inEscrow: payStats.inEscrow || 0,
        activeContractsCount: contracts.filter(c => c.status === 'In Progress').length,
        completedContractsCount: contracts.filter(c => c.status === 'Completed').length,
        totalApplicationsCount: applications.length,
        acceptedApplicationsCount: applications.filter(a => a.status === 'Accepted').length,
        pendingApplicationsCount: applications.filter(a => a.status === 'Submitted' || a.status === 'Under Review').length
      });

      setActiveContracts(contracts.filter(c => c.status === 'In Progress').slice(0, 3));
      setRecommendedGigs(aiRes.data.recommendations || []);
      setProfileEvaluation(evalRes.data.evaluation);
      setLoading(false);
    });
  }, [user]);

  // Earnings trend data for chart
  const earningsData = [
    { name: 'Aug', amount: 450 },
    { name: 'Sep', amount: 800 },
    { name: 'Oct', amount: 1200 },
    { name: 'Nov', amount: stats.totalEarnings || 2400 }
  ];

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#A4002B] via-[#64001D] to-[#450014] text-white shadow-xl relative overflow-hidden border border-[#D5B1A0]/20">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider text-[#FAF5F2]">
            Student Freelancer Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.full_name}! 👋
          </h1>
          <p className="text-[#D5B1A0] text-xs sm:text-sm leading-relaxed">
            You have <strong className="text-white">{stats.activeContractsCount} active projects</strong> and{' '}
            <strong className="text-white">{stats.pendingApplicationsCount} proposals</strong> under review.
          </p>
        </div>
      </div>

      {/* Profile Completion Alert / Meter */}
      {profileEvaluation && profileEvaluation.completionPercentage < 100 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-[#A4002B] dark:text-[#D5B1A0]">
                Profile Completion: {profileEvaluation.completionPercentage}%
              </span>
              <div className="w-24 sm:w-36 h-2 bg-[#E9D3C9] dark:bg-[#450014] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#A4002B] rounded-full transition-all"
                  style={{ width: `${profileEvaluation.completionPercentage}%` }}
                />
              </div>
            </div>
            <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
              {profileEvaluation.recommendations[0] || 'Complete your student profile to unlock high-budget gigs!'}
            </p>
          </div>
          <Link
            to="/freelancer/profile"
            className="px-4 py-2 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white text-xs font-semibold whitespace-nowrap shadow-sm"
          >
            Improve Profile
          </Link>
        </div>
      )}

      {/* 4 Stats Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#756A6D] dark:text-[#D5B1A0]">
            <span className="text-xs font-semibold">Total Earnings</span>
            <div className="p-2 rounded-xl bg-[#E9D3C9]/40 dark:bg-[#450014] text-[#A4002B] dark:text-[#FAF5F2]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#A4002B] dark:text-white">
            ${stats.totalEarnings}
          </p>
          <p className="text-[11px] text-[#258451] dark:text-[#4ADE80] font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            95% student payout rate
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#756A6D] dark:text-[#D5B1A0]">
            <span className="text-xs font-semibold">In Escrow (Pending)</span>
            <div className="p-2 rounded-xl bg-[#E9D3C9]/40 dark:bg-[#450014] text-[#A4002B] dark:text-[#FAF5F2]">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#A4002B] dark:text-white">
            ${stats.inEscrow}
          </p>
          <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0]">
            Funds locked in active projects
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#756A6D] dark:text-[#D5B1A0]">
            <span className="text-xs font-semibold">Proposals Submitted</span>
            <div className="p-2 rounded-xl bg-[#E9D3C9]/40 dark:bg-[#450014] text-[#64001D] dark:text-[#FAF5F2]">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#A4002B] dark:text-white">
            {stats.totalApplicationsCount}
          </p>
          <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0]">
            {stats.acceptedApplicationsCount} accepted ({Math.round((stats.acceptedApplicationsCount / (stats.totalApplicationsCount || 1)) * 100)}% win rate)
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#756A6D] dark:text-[#D5B1A0]">
            <span className="text-xs font-semibold">Active Projects</span>
            <div className="p-2 rounded-xl bg-[#E9D3C9]/40 dark:bg-[#450014] text-[#A4002B] dark:text-[#FAF5F2]">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#A4002B] dark:text-white">
            {stats.activeContractsCount}
          </p>
          <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0]">
            {stats.completedContractsCount} successfully completed
          </p>
        </div>

      </div>

      {/* Main Row: Earnings Chart + Active Contracts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Earnings Growth Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#292126] dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
              Earnings Trajectory
            </h2>
            <Link to="/freelancer/earnings" className="text-xs text-[#A4002B] dark:text-[#D5B1A0] font-semibold hover:underline">
              View Detailed Ledger
            </Link>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={earningsData}>
                <defs>
                  <linearGradient id="earningsColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A4002B" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#D5B1A0" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#756A6D" fontSize={12} tickLine={false} />
                <YAxis stroke="#756A6D" fontSize={12} tickLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  formatter={(value) => [`$${value}`, 'Earnings']}
                  contentStyle={{ backgroundColor: '#450014', borderColor: '#64001D', borderRadius: '12px', color: '#FAF5F2' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#A4002B" strokeWidth={3} fillOpacity={1} fill="url(#earningsColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ongoing Active Contracts */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active Contracts
              </h2>
              <Link to="/freelancer/contracts" className="text-xs text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                All
              </Link>
            </div>

            {activeContracts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-10">
                No active contracts right now. Apply to gigs to land your next project!
              </p>
            ) : (
              <div className="space-y-3">
                {activeContracts.map((c) => (
                  <Link
                    key={c.id}
                    to={`/freelancer/contracts/${c.id}`}
                    className="block p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 hover:bg-primary-50/50 dark:hover:bg-primary-950/20 border border-slate-200/60 dark:border-slate-800 transition-colors"
                  >
                    <p className="font-bold text-xs text-slate-900 dark:text-white truncate">
                      {c.title}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        ${c.agreed_budget}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Clock className="w-3 h-3" /> In Progress
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/freelancer/explore"
            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700/60 hover:bg-primary-600 hover:text-white text-slate-700 dark:text-slate-200 text-xs font-semibold text-center transition-colors block"
          >
            Find New Opportunities
          </Link>
        </div>

      </div>

      {/* AI-Powered Gig Recommendations */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 text-xs font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-primary-500" />
              AI Intelligent Recommendations
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Projects Tailored to Your Skills & Coursework
            </h2>
          </div>
          <Link
            to="/freelancer/explore"
            className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
          >
            Explore all open gigs <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommendedGigs.slice(0, 3).map((gig) => (
            <div
              key={gig.id}
              className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col justify-between hover:shadow-lg transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-primary-600 dark:text-primary-400">
                    {gig.matchPercentage}% Skill Match
                  </span>
                  <span className="text-slate-500 dark:text-slate-300 text-[11px] font-semibold">
                    ${gig.budget}
                  </span>
                </div>

                <Link to={`/gigs/${gig.id}`} className="block group">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-primary-600 transition-colors line-clamp-1">
                    {gig.title}
                  </h3>
                </Link>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {gig.description}
                </p>

                {gig.matchReasons && gig.matchReasons.length > 0 && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                    ✓ {gig.matchReasons[0]}
                  </p>
                )}
              </div>

              <div className="pt-4 mt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  {gig.project_duration}
                </span>
                <Link
                  to={`/gigs/${gig.id}?apply=true`}
                  className="px-3.5 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold"
                >
                  Quick Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
