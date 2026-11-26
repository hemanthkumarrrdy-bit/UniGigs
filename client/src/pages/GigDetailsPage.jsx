import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  DollarSign,
  Clock,
  Calendar,
  Users,
  Building,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  Share2,
  Star,
  Send,
  Loader2
} from 'lucide-react';

export default function GigDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isFreelancer } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Application form state
  const [showApplyModal, setShowApplyModal] = useState(searchParams.get('apply') === 'true');
  const [coverLetter, setCoverLetter] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/projects/${id}`)
      .then((res) => {
        if (res.data.success) {
          setProject(res.data.project);
          setBidAmount(res.data.project.budget);
          setEstimatedDuration(res.data.project.project_duration);
        }
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Failed to load project details.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  // AI Proposal Generator trigger
  const handleGenerateAiProposal = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setAiGenerating(true);
    try {
      const res = await api.post('/ai/generate-proposal', { project_id: id });
      if (res.data.success) {
        setCoverLetter(res.data.draft);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isFreelancer) {
      setApplyError('Only freelancer accounts can apply for projects.');
      return;
    }

    setSubmitting(true);
    setApplyError('');

    try {
      const res = await api.post('/applications', {
        project_id: id,
        cover_letter: coverLetter,
        bid_amount: parseFloat(bidAmount),
        estimated_duration: estimatedDuration
      });

      if (res.data.success) {
        setApplySuccess(true);
        setTimeout(() => {
          setShowApplyModal(false);
          navigate('/freelancer/applications');
        }, 1500);
      }
    } catch (err) {
      setApplyError(err.response?.data?.message || 'Failed to submit proposal.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto" />
        <p className="text-xs text-slate-500 mt-2">Loading gig details...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Project Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'This listing may have been closed or removed.'}</p>
        <Link to="/gigs" className="px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold inline-block">
          Return to Gigs
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      
      {/* Back button */}
      <Link
        to="/gigs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore Gigs
      </Link>

      {/* Main Project Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Details & Description */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
            
            {/* Category & Status Badge */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 text-xs font-semibold">
                {project.category?.name || 'General Project'}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                project.status === 'Open'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-600'
              }`}>
                ● {project.status}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {project.title}
            </h1>

            {/* Meta Row */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 py-3 border-y border-slate-100 dark:border-slate-700/60">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                Duration: <strong className="text-slate-700 dark:text-slate-200">{project.project_duration}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" />
                Applicants: <strong className="text-slate-700 dark:text-slate-200">{project.proposals_count || 0}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                Posted: <strong className="text-slate-700 dark:text-slate-200">{new Date(project.created_at).toLocaleDateString()}</strong>
              </span>
            </div>

            {/* Project Description */}
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Project Overview & Requirements
              </h2>
              <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {project.description}
              </div>
            </div>

            {/* Required Skills */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700/60">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Required Technical Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.skills?.map((sk) => (
                  <span
                    key={sk.id}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium"
                  >
                    {sk.name}
                  </span>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* Right 1 Col: Apply Action & Client Info */}
        <div className="space-y-6">
          
          {/* Budget & Apply Card */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-6 shadow-sm">
            <div>
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold block">
                Agreed Project Budget
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-slate-900 dark:text-white">
                  ${project.budget}
                </span>
                <span className="text-xs text-slate-500 capitalize">
                  ({project.payment_type} Price)
                </span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Project funds are protected in contract escrow until completion.</span>
            </div>

            {/* Action Buttons */}
            {project.status === 'Open' ? (
              <button
                onClick={() => setShowApplyModal(true)}
                className="w-full py-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm shadow-lg shadow-primary-500/25 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Submit Proposal
              </button>
            ) : (
              <button
                disabled
                className="w-full py-3.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-500 text-sm font-semibold cursor-not-allowed"
              >
                Project In Progress / Closed
              </button>
            )}
          </div>

          {/* Client Profile Card */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              About The Client
            </h3>

            <div className="flex items-center gap-3">
              <img
                src={project.client?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=Client'}
                alt={project.client?.full_name}
                className="w-12 h-12 rounded-2xl object-cover ring-2 ring-primary-500/20"
              />
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">
                  {project.client?.company_name || project.client?.full_name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {project.client?.industry || 'Enterprise Client'}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between">
                <span>Client Rating</span>
                <span className="font-bold flex items-center gap-1 text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  {project.client?.average_rating || 5.0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Projects Posted</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {project.client?.posted_projects_count || 1}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Payment Verification</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* APPLY FOR PROJECT MODAL / DRAWER */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Submit Proposal for Project
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-sm">
                  {project.title}
                </p>
              </div>
              <button
                onClick={() => setShowApplyModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {applySuccess ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Proposal Submitted!</h4>
                <p className="text-xs text-slate-500">The client will review your submission and contact you directly.</p>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                
                {applyError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs">
                    {applyError}
                  </div>
                )}

                {/* Cover letter with AI button */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Personalized Proposal & Approach
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateAiProposal}
                      disabled={aiGenerating}
                      className="inline-flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 font-semibold hover:underline"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {aiGenerating ? 'Drafting with AI...' : 'Draft with AI Assistant'}
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    required
                    placeholder="Describe how your skills, coursework, or past projects make you the ideal student freelancer for this work..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>

                {/* Bid Amount & Delivery Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Your Bid Amount ($ USD)
                    </label>
                    <input
                      type="number"
                      required
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Estimated Delivery Time
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 10 days, 2 weeks"
                      value={estimatedDuration}
                      onChange={(e) => setEstimatedDuration(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold shadow-md shadow-primary-500/20"
                  >
                    {submitting ? 'Submitting...' : 'Send Proposal'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
