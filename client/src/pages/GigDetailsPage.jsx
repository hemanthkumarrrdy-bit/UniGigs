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
  Loader2,
  AlertTriangle,
  Briefcase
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
          setEstimatedDuration(res.data.project.project_duration || '2 weeks');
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
      setApplyError('Only verified student / freelancer accounts can submit proposals.');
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
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <Loader2 className="w-10 h-10 animate-spin text-[#A4002B] mx-auto" />
        <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] mt-3 font-medium">
          Loading gig specifications...
        </p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#C62828]/10 text-[#C62828] flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-[#292126] dark:text-white">Project Not Found</h2>
        <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
          {error || 'This project listing may have been completed, closed, or moved.'}
        </p>
        <Link
          to="/gigs"
          className="px-5 py-2.5 rounded-xl bg-[#A4002B] text-white text-xs font-bold shadow-md shadow-[#A4002B]/20 inline-block transition-all hover:bg-[#450014]"
        >
          Return to Explore Gigs
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      
      {/* Breadcrumb / Back button */}
      <div className="flex items-center gap-2 text-xs text-[#756A6D] dark:text-[#D5B1A0]">
        <Link to="/" className="hover:text-[#A4002B] dark:hover:text-white">Home</Link>
        <span>/</span>
        <Link to="/gigs" className="hover:text-[#A4002B] dark:hover:text-white">Explore Gigs</Link>
        <span>/</span>
        {project.category?.slug && (
          <>
            <Link to={`/gigs?category=${project.category.slug}`} className="hover:text-[#A4002B] dark:hover:text-white">
              {project.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="font-semibold text-[#A4002B] dark:text-white truncate max-w-xs">{project.title}</span>
      </div>

      {/* Main Project Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Details & Description */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 sm:p-8 space-y-6 shadow-sm">
            
            {/* Category & Status Badge */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3.5 py-1 rounded-full bg-[#E9D3C9]/70 dark:bg-[#450014] text-[#64001D] dark:text-[#D5B1A0] text-xs font-bold border border-[#E8DAD5] dark:border-[#450014]">
                {project.category?.name || 'General Project'}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                project.status === 'Open'
                  ? 'bg-[#258451]/10 text-[#258451] border border-[#258451]/20'
                  : 'bg-[#D69A32]/10 text-[#D69A32] border border-[#D69A32]/20'
              }`}>
                <span className="w-2 h-2 rounded-full bg-current" />
                {project.status}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#292126] dark:text-white leading-tight">
              {project.title}
            </h1>

            {/* Meta Row */}
            <div className="flex flex-wrap items-center gap-6 text-xs text-[#756A6D] dark:text-[#D5B1A0] py-3.5 border-y border-[#E8DAD5] dark:border-[#450014]">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
                Duration: <strong className="text-[#292126] dark:text-white font-bold">{project.project_duration || 'Flexible'}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
                Applicants: <strong className="text-[#292126] dark:text-white font-bold">{project.proposals_count || 0}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
                Posted: <strong className="text-[#292126] dark:text-white font-bold">{new Date(project.created_at).toLocaleDateString()}</strong>
              </span>
            </div>

            {/* Project Description */}
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[#292126] dark:text-white">
                Project Overview & Deliverables
              </h2>
              <div className="text-xs sm:text-sm text-[#292126] dark:text-[#FAF5F2] leading-relaxed whitespace-pre-line">
                {project.description}
              </div>
            </div>

            {/* Required Skills */}
            <div className="space-y-3 pt-5 border-t border-[#E8DAD5] dark:border-[#450014]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#756A6D] dark:text-[#D5B1A0]">
                Required Technical Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.skills?.map((sk) => (
                  <span
                    key={sk.id}
                    className="px-3 py-1.5 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-semibold border border-[#E8DAD5] dark:border-[#450014]"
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
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 space-y-6 shadow-sm">
            <div>
              <span className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0] uppercase tracking-wider font-bold block">
                Agreed Project Budget
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-[#A4002B] dark:text-white">
                  ${project.budget}
                </span>
                <span className="text-xs text-[#756A6D] dark:text-[#D5B1A0] capitalize">
                  ({project.payment_type || 'fixed'} price)
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#258451]/10 border border-[#258451]/20 text-xs text-[#258451] dark:text-[#4ADE80] flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>Project funds are secured in UniGigs contract escrow until milestone approval.</span>
            </div>

            {/* Action Buttons */}
            {project.status === 'Open' ? (
              <button
                onClick={() => setShowApplyModal(true)}
                className="w-full py-3.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-sm shadow-lg shadow-[#A4002B]/25 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Submit Proposal Now
              </button>
            ) : (
              <button
                disabled
                className="w-full py-3.5 rounded-xl bg-[#E8DAD5] dark:bg-[#450014] text-[#756A6D] dark:text-[#D5B1A0] text-sm font-semibold cursor-not-allowed"
              >
                Project In Progress / Closed
              </button>
            )}
          </div>

          {/* Client Profile Card */}
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#756A6D] dark:text-[#D5B1A0]">
              About The Client
            </h3>

            <div className="flex items-center gap-3">
              <img
                src={project.client?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'}
                alt={project.client?.full_name}
                className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#A4002B]/20"
              />
              <div>
                <p className="font-bold text-[#292126] dark:text-white text-sm">
                  {project.client?.company_name || project.client?.full_name}
                </p>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
                  {project.client?.industry || 'Technology & Digital Services'}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#E8DAD5] dark:border-[#450014] text-xs text-[#292126] dark:text-[#FAF5F2]">
              <div className="flex items-center justify-between">
                <span className="text-[#756A6D] dark:text-[#D5B1A0]">Client Rating</span>
                <span className="font-bold flex items-center gap-1 text-[#D69A32]">
                  <Star className="w-3.5 h-3.5 fill-[#D69A32]" />
                  {project.client?.average_rating || 5.0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#756A6D] dark:text-[#D5B1A0]">Projects Posted</span>
                <span className="font-semibold text-[#292126] dark:text-white">
                  {project.client?.posted_projects_count || 1}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#756A6D] dark:text-[#D5B1A0]">Payment Escrow</span>
                <span className="text-[#258451] font-semibold flex items-center gap-1">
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
        <div className="fixed inset-0 z-50 bg-[#450014]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#30121B] rounded-3xl max-w-2xl w-full border border-[#E8DAD5] dark:border-[#450014] p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-4 border-b border-[#E8DAD5] dark:border-[#450014]">
              <div>
                <h3 className="text-xl font-bold text-[#292126] dark:text-white">
                  Submit Proposal for Project
                </h3>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] mt-0.5 truncate max-w-sm">
                  {project.title}
                </p>
              </div>
              <button
                onClick={() => setShowApplyModal(false)}
                className="text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white text-sm p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {applySuccess ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#258451] mx-auto" />
                <h4 className="text-lg font-bold text-[#292126] dark:text-white">Proposal Submitted Successfully!</h4>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">The client will review your submission and contact you directly.</p>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                
                {applyError && (
                  <div className="p-3 rounded-xl bg-[#C62828]/15 border border-[#C62828]/30 text-[#C62828] text-xs">
                    {applyError}
                  </div>
                )}

                {/* Cover letter with AI button */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2]">
                      Personalized Proposal & Approach
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateAiProposal}
                      disabled={aiGenerating}
                      className="inline-flex items-center gap-1.5 text-xs text-[#A4002B] dark:text-[#D5B1A0] font-semibold hover:underline"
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
                    className="w-full p-3 bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                  />
                </div>

                {/* Bid Amount & Delivery Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                      Your Bid Amount ($ USD)
                    </label>
                    <input
                      type="number"
                      required
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                      Estimated Delivery Time
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 10 days, 2 weeks"
                      value={estimatedDuration}
                      onChange={(e) => setEstimatedDuration(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#E8DAD5] dark:border-[#450014] text-xs font-semibold text-[#756A6D] dark:text-[#D5B1A0] hover:bg-[#FAF5F2]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white text-xs font-bold shadow-md shadow-[#A4002B]/20 transition-all"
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
