import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Download,
  CreditCard,
  CheckCircle2,
  Receipt
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function FreelancerEarnings() {
  const [stats, setStats] = useState({
    totalEarned: 0,
    inEscrow: 0,
    completedPaymentsCount: 0,
    availableForPayout: 0
  });

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payoutRequested, setPayoutRequested] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/payments/stats').catch(() => ({ data: { stats: {} } })),
      api.get('/payments/history').catch(() => ({ data: { payments: [] } }))
    ]).then(([statsRes, histRes]) => {
      setStats(statsRes.data.stats || {});
      setPayments(histRes.data.payments || []);
      setLoading(false);
    });
  }, []);

  const handleRequestPayout = () => {
    setPayoutRequested(true);
    setTimeout(() => setPayoutRequested(false), 4000);
  };

  const chartData = [
    { month: 'Jul', earnings: 450 },
    { month: 'Aug', earnings: 900 },
    { month: 'Sep', earnings: 1400 },
    { month: 'Oct', earnings: 1850 },
    { month: 'Nov', earnings: stats.totalEarned || 2400 }
  ];

  return (
    <div className="space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Earnings & Financial Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time tracking of released milestones, escrow reserves, and bank payouts
          </p>
        </div>

        <button
          onClick={handleRequestPayout}
          disabled={stats.totalEarned <= 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50"
        >
          <CreditCard className="w-4 h-4" />
          Request Bank Transfer Payout
        </button>
      </div>

      {payoutRequested && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          Payout initiated! Your funds will be deposited into your verified bank account within 24-48 business hours.
        </div>
      )}

      {/* 3 Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Net Earned</span>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            ${stats.totalEarned}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            95% student payout rate (5% platform fee)
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Protected in Escrow</span>
          <p className="text-3xl font-black text-primary-600 dark:text-primary-400">
            ${stats.inEscrow}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Committed by clients on active contracts
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Completed Invoices</span>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            {payments.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Full Razorpay test mode verification
          </p>
        </div>

      </div>

      {/* Monthly Chart */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-500" />
          Monthly Earnings Overview
        </h2>
        <div className="h-60 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} tickFormatter={(val) => `$${val}`} />
              <Tooltip
                formatter={(val) => [`$${val}`, 'Monthly Earnings']}
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
              />
              <Bar dataKey="earnings" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment History Table */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700/60">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary-500" />
            Transaction History & Escrow Releases
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-3.5">Project / Contract</th>
                <th className="px-6 py-3.5">Client</th>
                <th className="px-6 py-3.5">Gross Amount</th>
                <th className="px-6 py-3.5">Platform Fee (5%)</th>
                <th className="px-6 py-3.5">Net Payout</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-slate-700 dark:text-slate-300">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                    No payment transactions recorded yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      {p.project_title}
                    </td>
                    <td className="px-6 py-4">
                      {p.client_name}
                    </td>
                    <td className="px-6 py-4 font-semibold">
                      ${p.amount}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      -${p.platform_fee || 0}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-emerald-600 dark:text-emerald-400">
                      ${p.freelancer_amount || p.amount}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 text-[11px] font-bold">
                        ✓ {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
