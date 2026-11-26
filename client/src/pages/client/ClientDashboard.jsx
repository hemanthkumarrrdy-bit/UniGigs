import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Briefcase,
  Users,
  DollarSign,
  PlusCircle,
  Clock,
  CheckCircle2,
  TrendingUp,
  FolderKanban,
  FileText,
  ArrowRight,
  ShieldCheck,
  Star
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

export default function ClientDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalSpent: 0,
    activeInEscrow: 0,
    postedProjectsCount: 0,
    activeProjectsCount: 0,
    completedProjectsCount: 0,
    totalApplicantsCount: 0,
    hiredFreelancersCount: 0
  });

  const [myProjects, setMyProjects] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/payments/stats').catch(() => ({ data: { stats: {} } })),
      api.get('/projects/my-projects').catch(() => ({ data: { projects: [] } })),
      api.get('/applications/client-applications').catch(() => ({ data: { applications: [] } })),
      api.get('/contracts').catch(() => ({ data: { contracts: [] } }))
    ]).then(([payRes, projRes, appRes, contRes]) => {
      const projects = projRes.data.projects || [];
      const applications = appRes.data.applications || [];
      const contracts = contRes.data.contracts || [];
      const payStats = payRes.data.stats || {};

      setStats({
        totalSpent: payStats.totalSpent || user?.profile?.total_spent || 0,
        activeInEscrow: payStats.activeInEscrow || 0,
        postedProjectsCount: projects.length,
        activeProjectsCount: projects.filter(p => p.status === 'In Progress' || p.status === 'Open').length,
        completedProjectsCount: projects.filter(p => p.status === 'Completed').length,
        totalApplicantsCount: applications.length,
        hiredFreelancersCount: contracts.length
      });

      setMyProjects(projects.slice(0, 4));
      setRecentApplications(applications.slice(0, 4));
      setLoading(false);
    });
  }, [user]);

  const spendingChart = [
    { month: 'Jul', spent: 300 },
    { month: 'Aug', spent: 750 },
    { month: 'Sep', spent: 1200 },
    { month: 'Oct', spent: 1800 },
    { month: 'Nov', spent: stats.totalSpent || 2400 }
  ];

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-primary-950 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-semibold uppercase tracking-wider">
            Client & Enterprise Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.full_name}! 🚀
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Manage your project milestones, review student talent proposals, and fund secure escrow contracts.
          </p>
        </div>

        <Link
          to="/client/post-project"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-accent-500 hover:bg-accent-600 text-white font-bold text-xs shadow-lg shadow-accent-500/25 transition-all hover:scale-105 whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Post New Project
        </Link>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Spent</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            ${stats.totalSpent}
          </p>
          <p className="text-[11px] text-slate-500">
            Across {stats.completedProjectsCount} completed contracts
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Active In Escrow</span>
            <div className="p-2 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-primary-600 dark:text-primary-400">
            ${stats.activeInEscrow}
          </p>
          <p className="text-[11px] text-slate-500">
            Locked safely until milestone approval
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Applicants</span>
            <div className="p-2 rounded-xl bg-secondary-50 dark:bg-secondary-950/40 text-secondary-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {stats.totalApplicantsCount}
          </p>
          <p className="text-[11px] text-slate-500">
            {stats.hiredFreelancersCount} candidates hired
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Posted Projects</span>
            <div className="p-2 rounded-xl bg-accent-50 dark:bg-accent-950/40 text-accent-600">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {stats.postedProjectsCount}
          </p>
          <p className="text-[11px] text-slate-500">
            {stats.activeProjectsCount} currently open or active
          </p>
        </div>

      </div>

      {/* Main Grid: Spending Chart + Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Spending Trend */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              Project Expenditure Over Time
            </h2>
            <Link to="/client/payments" className="text-xs text-primary-600 dark:text-primary-400 font-semibold hover:underline">
              View Payments
            </Link>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spendingChart}>
                <defs>
                  <linearGradient id="spendingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  formatter={(val) => [`$${val}`, 'Expenditure']}
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="spent" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#spendingGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Applicants */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Applicants
              </h2>
              <Link to="/client/applications" className="text-xs text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                View All
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10">
                No applicants yet. Post a project to receive student proposals.
              </p>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={app.freelancer?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                        alt={app.freelancer?.full_name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {app.freelancer?.full_name}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[140px]">
                          {app.project?.title}
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/client/applications"
                      className="px-2.5 py-1 rounded-lg bg-primary-50 dark:bg-primary-950/40 text-primary-600 font-semibold text-[11px]"
                    >
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/client/freelancers"
            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-semibold text-center transition-colors block"
          >
            Find & Invite Freelancers
          </Link>
        </div>

      </div>

      {/* Posted Projects Grid */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            My Posted Projects
          </h2>
          <Link
            to="/client/projects"
            className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
          >
            Manage All Projects
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {myProjects.map((proj) => (
            <div
              key={proj.id}
              className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col justify-between hover:shadow-md transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                    proj.status === 'Open' ? 'bg-emerald-50 text-emerald-600' : 'bg-primary-50 text-primary-600'
                  }`}>
                    ● {proj.status}
                  </span>
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                    ${proj.budget}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {proj.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {proj.description}
                </p>
              </div>

              <div className="pt-4 mt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {proj.proposals_count || 0} proposals received
                </span>
                <Link
                  to="/client/applications"
                  className="text-primary-600 font-semibold hover:underline"
                >
                  View Applicants →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
