import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { openRazorpayEscrowCheckout } from '../../utils/razorpayCheckout';
import {
  ShieldCheck,
  Receipt,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2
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
  const [processingPay, setProcessingPay] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState('');
  const [paymentError, setPaymentError] = useState('');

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
      const unfunded = clist.filter((c) => c.payment_status === 'Unfunded');
      const preferred = unfunded[0] || clist[0];
      if (preferred && (!selectedContractId || !clist.some((c) => c.id === selectedContractId))) {
        setSelectedContractId(preferred.id);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    loadPaymentData();
  }, []);

  const selectedContract = contracts.find((c) => c.id === selectedContractId);

  const handleRazorpayPayment = async () => {
    if (!selectedContractId || processingPay) return;
    setPaymentError('');
    setPaymentSuccess('');
    setProcessingPay(true);

    await openRazorpayEscrowCheckout({
      contractId: selectedContractId,
      onSuccess: () => {
        setProcessingPay(false);
        setPaymentSuccess('Razorpay Test Mode payment verified! Escrow status is now Funded.');
        loadPaymentData();
        setTimeout(() => setPaymentSuccess(''), 5000);
      },
      onError: (msg) => {
        setProcessingPay(false);
        setPaymentError(msg);
      },
      onDismiss: () => {
        setProcessingPay(false);
      }
    });
  };

  return (
    <div className="space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Payments & Escrow Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Powered by Razorpay Test Mode Checkout. Track project escrow deposits, UPI/card orders, and invoices.
          </p>
        </div>

        {contracts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedContractId}
              onChange={(e) => {
                setSelectedContractId(e.target.value);
                setPaymentError('');
              }}
              className="px-3 py-2 bg-white dark:bg-slate-800 border border-[#E8DAD5] dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            >
              {contracts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} (${c.agreed_budget}) — {c.payment_status}
                </option>
              ))}
            </select>
            <button
              onClick={handleRazorpayPayment}
              disabled={processingPay || selectedContract?.payment_status !== 'Unfunded'}
              className="px-4 py-2 rounded-xl bg-[#A4002B] hover:bg-[#450014] disabled:opacity-50 text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {processingPay ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CreditCard className="w-3.5 h-3.5" />}
              {processingPay
                ? 'Opening Razorpay...'
                : selectedContract?.payment_status === 'Unfunded'
                ? 'Fund Escrow with Razorpay'
                : `Escrow ${selectedContract?.payment_status || 'Funded'}`}
            </button>
          </div>
        )}
      </div>

      {paymentSuccess && (
        <div className="p-4 rounded-2xl bg-[#258451]/10 border border-[#258451]/30 text-[#258451] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{paymentSuccess}</span>
        </div>
      )}

      {paymentError && (
        <div className="p-4 rounded-2xl bg-[#C62828]/10 border border-[#C62828]/25 text-[#C62828] text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{paymentError}</span>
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
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Allocated to active in-progress contracts
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Invoices & Receipts</span>
          <p className="text-3xl font-black text-slate-900 dark:text-white">
            {payments.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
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
            <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-700">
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
                    <td className="px-6 py-4 uppercase font-mono text-[11px] text-slate-500 dark:text-slate-400">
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
