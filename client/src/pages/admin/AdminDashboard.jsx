import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Users,
  Briefcase,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Receipt,
  CheckCircle2,
  Sliders
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    freelancersCount: 0,
    clientsCount: 0,
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalApplications: 0,
    activeContracts: 0,
    totalGrossRevenue: 0,
    platformCommissionEarned: 0,
    monthlyStats: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then((res) => {
        if (res.data.success) {
          setStats(res.data.stats || {});
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#A4002B] via-[#64001D] to-[#450014] text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#D5B1A0]/20">
        <div>
          <span className="px-3 py-1 rounded-full bg-white/10 text-[#FAF5F2] text-xs font-bold uppercase tracking-wider border border-[#D5B1A0]/30">
            Super Administrator Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">
            UniGigs Platform Analytics & Operations
          </h1>
          <p className="text-xs text-[#D5B1A0] mt-1">
            Real-time monitoring across student registrations, client contracts, and escrow transactions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/users"
            className="px-4 py-2 rounded-xl bg-[#D5B1A0] hover:bg-[#E9D3C9] text-[#450014] text-xs font-semibold shadow-md transition-colors"
          >
            Manage Users
          </Link>
          <Link
            to="/admin/projects"
            className="px-4 py-2 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white text-xs font-semibold border border-white/20 shadow-md transition-colors"
          >
            Moderate Projects
          </Link>
        </div>
      </div>

      {/* 4 Core Platform Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#756A6D] dark:text-[#D5B1A0]">
            <span className="text-xs font-semibold">Total Platform Users</span>
            <div className="p-2 rounded-xl bg-[#E9D3C9]/40 dark:bg-[#450014] text-[#A4002B] dark:text-[#FAF5F2]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#A4002B] dark:text-white">
            {stats.totalUsers}
          </p>
          <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0]">
            {stats.freelancersCount} Students • {stats.clientsCount} Clients
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#756A6D] dark:text-[#D5B1A0]">
            <span className="text-xs font-semibold">Platform Revenue (5% Fee)</span>
            <div className="p-2 rounded-xl bg-[#258451]/10 text-[#258451] dark:text-[#4ADE80]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#258451] dark:text-[#4ADE80]">
            ${stats.platformCommissionEarned}
          </p>
          <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0]">
            From ${stats.totalGrossRevenue} gross volume
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#756A6D] dark:text-[#D5B1A0]">
            <span className="text-xs font-semibold">Total Projects</span>
            <div className="p-2 rounded-xl bg-[#E9D3C9]/40 dark:bg-[#450014] text-[#64001D] dark:text-[#FAF5F2]">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#A4002B] dark:text-white">
            {stats.totalProjects}
          </p>
          <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0]">
            {stats.activeProjects} active • {stats.completedProjects} delivered
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[#756A6D] dark:text-[#D5B1A0]">
            <span className="text-xs font-semibold">Active Escrow Contracts</span>
            <div className="p-2 rounded-xl bg-[#E9D3C9]/40 dark:bg-[#450014] text-[#A4002B] dark:text-[#FAF5F2]">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-[#A4002B] dark:text-white">
            {stats.activeContracts}
          </p>
          <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0]">
            {stats.totalApplications} total proposals submitted
          </p>
        </div>

      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* User Growth */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-500" />
            Monthly User Registration Growth
          </h2>
          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthlyStats || []}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="users" stroke="#6366f1" fill="#818cf8" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Revenue */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            Gross Transaction Volume Trend ($)
          </h2>
          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyStats || []}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  formatter={(val) => [`$${val}`, 'Gross Volume']}
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
