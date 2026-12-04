import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Receipt, DollarSign, ShieldCheck, Loader2 } from 'lucide-react';

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/transactions')
      .then((res) => {
        if (res.data.success) {
          setTransactions(res.data.transactions || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Platform Transactions Ledger
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Full audit records of all payments, Razorpay test order signatures, and commission fees
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-3.5">Contract</th>
                <th className="px-6 py-3.5">Client</th>
                <th className="px-6 py-3.5">Freelancer</th>
                <th className="px-6 py-3.5">Gross Amount</th>
                <th className="px-6 py-3.5">Platform Fee</th>
                <th className="px-6 py-3.5">Order ID</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" />
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                    No transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      {t.contract_title || 'Contract'}
                    </td>
                    <td className="px-6 py-4">{t.client_name}</td>
                    <td className="px-6 py-4">{t.freelancer_name}</td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">${t.amount}</td>
                    <td className="px-6 py-4 font-semibold text-emerald-600">+${t.platform_fee || 0}</td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-400">{t.razorpay_order_id}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[11px]">
                        ✓ {t.status}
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
