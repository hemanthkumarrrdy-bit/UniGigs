import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  ChevronRight,
  FolderKanban
} from 'lucide-react';

export default function ClientContracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/contracts')
      .then((res) => {
        if (res.data.success) {
          setContracts(res.data.contracts || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Hired Freelancers & Active Contracts
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review submissions, manage milestone deliverables, and release payments upon approval
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 bg-white dark:bg-slate-800 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : contracts.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <FolderKanban className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No hired contracts yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Review submitted proposals and accept a candidate to initiate an active contract.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {contracts.map((c) => (
            <div
              key={c.id}
              className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 hover:shadow-md transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                    Contract #{c.id.substring(c.id.length - 6)}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {c.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    c.status === 'Completed'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-primary-50 text-primary-600'
                  }`}>
                    ● {c.status}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-accent-50 dark:bg-accent-950/40 text-accent-700 dark:text-accent-300 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Escrow: {c.payment_status}
                  </span>
                </div>
              </div>

              {/* Freelancer row */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={c.freelancer?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                    alt={c.freelancer?.full_name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500/20"
                  />
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {c.freelancer?.full_name}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px]">{c.freelancer?.headline}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Agreed Budget</span>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">${c.agreed_budget}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Submissions</span>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                      {c.submissions?.length || 0} Reviewable
                    </span>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="flex justify-end pt-2">
                <Link
                  to={`/client/contracts/${c.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold shadow-md shadow-primary-500/20"
                >
                  Review Deliverables & Manage
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
