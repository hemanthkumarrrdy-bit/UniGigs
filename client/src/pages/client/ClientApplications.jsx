import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  FileText,
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  GraduationCap,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  Loader2
} from 'lucide-react';

export default function ClientApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hiringId, setHiringId] = useState(null);

  const loadApplications = () => {
    setLoading(true);
    api.get('/applications/client-applications')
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

  const handleStatusUpdate = async (appId, newStatus) => {
    if (newStatus === 'Accepted') {
      if (!window.confirm('Accept this proposal and hire freelancer? This will create an active contract held in project escrow.')) return;
      setHiringId(appId);
    }

    try {
      const res = await api.patch(`/applications/${appId}/status`, { status: newStatus });
      if (res.data.success) {
        if (newStatus === 'Accepted' && res.data.contract) {
          navigate(`/client/contracts/${res.data.contract.id}`);
          return;
        }
        loadApplications();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHiringId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600">✓ Hired & Active</span>;
      case 'Shortlisted':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary-50 text-primary-600">⭐ Shortlisted</span>;
      case 'Rejected':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-600">✕ Rejected</span>;
      case 'Withdrawn':
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300">Withdrawn</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600">New Submission</span>;
    }
  };

  return (
    <div className="space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Review Applicant Proposals
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review student proposals, inspect verified coursework portfolios, and hire candidates
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 bg-white dark:bg-slate-800 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <FileText className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No applicant proposals yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Proposals from interested student freelancers will appear here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-5 hover:shadow-md transition-all"
            >
              {/* Top Row: Candidate info & status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={app.freelancer?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                    alt={app.freelancer?.full_name}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-primary-500/20"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/freelancers/${app.freelancer_id}`}
                        className="font-bold text-base text-slate-900 dark:text-white hover:text-primary-600 transition-colors"
                      >
                        {app.freelancer?.full_name}
                      </Link>
                      <span className="flex items-center gap-0.5 text-xs font-bold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {app.freelancer?.average_rating || 5.0}
                      </span>
                    </div>
                    <p className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1 font-medium">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {app.freelancer?.college || 'University Talent'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(app.status)}
                  <Link
                    to={`/freelancers/${app.freelancer_id}`}
                    className="px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                  >
                    View Portfolio
                  </Link>
                </div>
              </div>

              {/* Proposal Cover Letter */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-semibold mb-1">
                  <span>Target Project: <strong className="text-slate-800 dark:text-slate-200">{app.project?.title}</strong></span>
                  <span>Bid: <strong className="text-emerald-600 dark:text-emerald-400 font-bold">${app.bid_amount}</strong> ({app.estimated_duration})</span>
                </div>
                <p className="whitespace-pre-line">{app.cover_letter}</p>
              </div>

              {/* Hiring Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                <span className="text-xs text-slate-400">
                  Submitted {new Date(app.created_at).toLocaleDateString()}
                </span>

                {app.status !== 'Accepted' && app.status !== 'Withdrawn' && (
                  <div className="flex items-center gap-2">
                    {app.status !== 'Shortlisted' && (
                      <button
                        onClick={() => handleStatusUpdate(app.id, 'Shortlisted')}
                        className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-700"
                      >
                        Shortlist
                      </button>
                    )}
                    <button
                      onClick={() => handleStatusUpdate(app.id, 'Rejected')}
                      className="px-3.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 text-xs font-semibold hover:bg-rose-50"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(app.id, 'Accepted')}
                      disabled={hiringId === app.id}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all hover:scale-105 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {hiringId === app.id ? 'Hiring...' : 'Hire Candidate & Fund Escrow'}
                    </button>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
