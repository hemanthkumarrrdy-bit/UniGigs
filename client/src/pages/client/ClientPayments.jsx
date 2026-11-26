import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  DollarSign,
  TrendingUp,
  ShieldCheck,
  Receipt,
  CreditCard,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function ClientPayments() {
  const [stats, setStats] = useState({
    totalSpent: 0,
    activeInEscrow: 0,
    invoicesCount: 0
  });

  const [payments, setPayments] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState('');
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [simulationSuccess, setSimulationSuccess] = useState('');

  const loadPaymentData = () => {
    setLoading(true);
    Promise.all([
      api.get('/payments/stats').catch(() => ({ data: { stats: {} } })),
      api.get('/payments/history').catch(() => ({ data: { payments: [] } })),
      api.get('/contracts').catch(() => ({ data: { contracts: [] } }))
    ]).then(([statsRes, histRes, contRes]) => {
      setStats(statsRes.data.stats || {});
      setPayments(histRes.data.payments || []);
      const clist = contRes.data.contracts || [];
      setContracts(clist);
      if (clist.length > 0 && !selectedContractId) {
        setSelectedContractId(clist[0].id);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    loadPaymentData();
  }, []);

  // Razorpay Test Mode Demo Simulation
  const handleSimulatePayment = async () => {
    if (!selectedContractId) return;
    setSimulating(true);
    try {
      const res = await api.post('/payments/simulate-demo-pay', {
        contract_id: selectedContractId
      });
      if (res.data.success) {
        setSimulationSuccess('Razorpay Test Mode Payment Captured! Escrow status: Funded.');
        loadPaymentData();
        setTimeout(() => setSimulationSuccess(''), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Payments & Escrow Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Integrated with Razorpay Test Mode. Track project payments, escrow allocations, and transaction receipts.
          </p>
        </div>

        {contracts.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              value={selectedContractId}
              onChange={(e) => setSelectedContractId(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            >
              {contracts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} (${c.agreed_budget})
                </option>
              ))}
            </select>
            <button
              onClick={handleSimulatePayment}
              disabled={simulating}
              className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-500/20 whitespace-nowrap"
            >
              {simulating ? 'Processing...' : 'Simulate Razorpay Test Pay'}
            </button>
          </div>
        )}
      </div>

      {simulationSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          {simulationSuccess}
        </div>
      )}

      {/* 3 Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Completed Spending</span>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            ${stats.totalSpent}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% verified test mode payments
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Locked in Escrow</span>
          <p className="text-3xl font-black text-primary-600 dark:text-primary-400">
            ${stats.activeInEscrow}
          </p>
          <p className="text-[11px] text-slate-500">
            Allocated to active in-progress contracts
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Invoices & Receipts</span>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            {payments.length}
          </p>
          <p className="text-[11px] text-slate-500">
            Complete transaction records
          </p>
        </div>

      </div>

      {/* Payment History Table */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700/60">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary-500" />
            Client Payment History & Invoices
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-3.5">Contract / Project</th>
                <th className="px-6 py-3.5">Freelancer</th>
                <th className="px-6 py-3.5">Amount</th>
                <th className="px-6 py-3.5">Method</th>
                <th className="px-6 py-3.5">Order ID</th>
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
                      {p.freelancer_name}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white">
                      ${p.amount}
                    </td>
                    <td className="px-6 py-4 uppercase font-mono text-[11px] text-slate-500">
                      {p.payment_method}
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-400">
                      {p.razorpay_order_id}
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
