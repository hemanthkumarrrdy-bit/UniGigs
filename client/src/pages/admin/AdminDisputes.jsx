import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function AdminDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDisputes = () => {
    setLoading(true);
    api.get('/admin/disputes')
      .then((res) => {
        if (res.data.success) {
          setDisputes(res.data.disputes || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDisputes();
  }, []);

  const handleResolve = async (id) => {
    const notes = window.prompt('Enter resolution notes:');
    if (!notes) return;
    try {
      await api.patch(`/admin/disputes/${id}/resolve`, {
        resolution_notes: notes,
        status: 'Resolved'
      });
      loadDisputes();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Contract Dispute Resolution
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review contested milestones, project deliverables, and arbitration requests
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        {disputes.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Zero Active Disputes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              All project contracts and escrow disbursements are running smoothly without conflicts.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {disputes.map((d) => (
              <div
                key={d.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Dispute #{d.id.substring(d.id.length - 6)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 font-bold">
                    {d.status}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Reason:</strong> {d.reason}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {d.description}
                </p>
                {d.status !== 'Resolved' && (
                  <button
                    onClick={() => handleResolve(d.id)}
                    className="px-4 py-1.5 rounded-xl bg-primary-600 text-white text-xs font-semibold"
                  >
                    Resolve Dispute
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
