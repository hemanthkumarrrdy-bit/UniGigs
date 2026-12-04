import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  FileText,
  Clock,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ChevronRight,
  Loader2
} from 'lucide-react';

export default function FreelancerApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadApplications = () => {
    setLoading(true);
    api.get('/applications/my-applications')
      .then((res) => {
        if (res.data.success) {
          setApplications(res.data.applications || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleWithdraw = async (appId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await api.patch(`/applications/${appId}/status`, { status: 'Withdrawn' });
      loadApplications();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center gap-1">✓ Accepted & Hired</span>;
      case 'Shortlisted':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-50 dark:bg-primary-950/40 text-primary-600">⭐ Shortlisted</span>;
      case 'Under Review':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600">👀 Under Review</span>;
      case 'Rejected':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600">✕ Rejected</span>;
      case 'Withdrawn':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300">Withdrawn</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600">Submitted</span>;
    }
  };

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          My Submitted Proposals
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Track the status of all your freelance project applications and bids
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 bg-white dark:bg-slate-800 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <FileText className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No applications submitted yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Browse open opportunities and use our AI proposal assistant to apply in minutes.
          </p>
          <Link
            to="/freelancer/explore"
            className="px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold inline-block"
          >
            Explore Open Gigs
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 hover:shadow-md transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <Link
                  to={`/gigs/${app.project_id}`}
                  className="font-bold text-base text-slate-900 dark:text-white hover:text-primary-600 transition-colors"
                >
                  {app.project?.title || 'Freelance Project'}
                </Link>
                <div>{getStatusBadge(app.status)}</div>
              </div>

              {/* Proposal summary */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Your Pitch:</p>
                <p className="line-clamp-2">{app.cover_letter}</p>
              </div>

              {/* Meta row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-700/60 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-4">
                  <span>
                    Your Bid: <strong className="text-slate-800 dark:text-slate-200 font-bold">${app.bid_amount}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Duration: <strong className="text-slate-800 dark:text-slate-200 font-bold">{app.estimated_duration}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Applied on: {new Date(app.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/gigs/${app.project_id}`}
                    className="text-primary-600 dark:text-primary-400 font-semibold hover:underline flex items-center gap-1"
                  >
                    View Project <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                  {app.status === 'Submitted' && (
                    <button
                      onClick={() => handleWithdraw(app.id)}
                      className="text-rose-500 hover:text-rose-700 hover:underline font-semibold"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
