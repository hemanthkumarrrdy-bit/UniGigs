import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { openRazorpayEscrowCheckout } from '../../utils/razorpayCheckout';
import {
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  CreditCard,
  ArrowLeft,
  FileCheck,
  ExternalLink,
  MessageSquare,
  AlertTriangle,
  Star,
  Check,
  RotateCcw,
  Loader2
} from 'lucide-react';

export default function ClientContractDetail() {
  const { id } = useParams();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  // Revision modal state
  const [revisionModalOpen, setRevisionModalOpen] = useState(false);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [revisionFeedback, setRevisionFeedback] = useState('');

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');
  const [fundingEscrow, setFundingEscrow] = useState(false);

  const loadContract = () => {
    setLoading(true);
    api.get(`/contracts/${id}`)
      .then((res) => {
        if (res.data.success) {
          setContract(res.data.contract);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadContract();
  }, [id]);

  const handleApproveSubmission = async (subId) => {
    if (!window.confirm('Approve this deliverable?')) return;
    try {
      const res = await api.patch(`/submissions/${subId}/approve`, {
        feedback: 'Deliverable approved! Great job.'
      });
      if (res.data.success) {
        setActionSuccess('Deliverable approved successfully!');
        setTimeout(() => setActionSuccess(''), 3000);
        loadContract();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestRevisionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSubmissionId || !revisionFeedback.trim()) return;

    try {
      const res = await api.patch(`/submissions/${selectedSubmissionId}/revision`, {
        feedback: revisionFeedback.trim()
      });
      if (res.data.success) {
        setRevisionModalOpen(false);
        setRevisionFeedback('');
        setActionSuccess('Revision requested with your feedback.');
        setTimeout(() => setActionSuccess(''), 3000);
        loadContract();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFundEscrow = async () => {
    if (fundingEscrow) return;
    setActionError('');
    setActionSuccess('');
    setFundingEscrow(true);

    await openRazorpayEscrowCheckout({
      contractId: id,
      onSuccess: () => {
        setFundingEscrow(false);
        setActionSuccess('Razorpay Test Mode payment verified! Contract escrow is now Funded.');
        loadContract();
      },
      onError: (msg) => {
        setFundingEscrow(false);
        setActionError(msg);
      },
      onDismiss: () => {
        setFundingEscrow(false);
      }
    });
  };

  const handleCompleteContract = async () => {
    if (!window.confirm('Mark this project as Completed and release escrow payment to the freelancer?')) return;
    try {
      const res = await api.patch(`/contracts/${id}/complete`);
      if (res.data.success) {
        setActionSuccess('Project marked Completed & payment released to freelancer!');
        loadContract();
        setReviewModalOpen(true); // Prompt review immediately!
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewSubmitting(true);
    try {
      const res = await api.post('/reviews', {
        contract_id: id,
        reviewee_id: contract.freelancer_id,
        rating,
        comment: reviewComment
      });
      if (res.data.success) {
        setReviewModalOpen(false);
        setActionSuccess('Review published successfully!');
        loadContract();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto" />
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Loading contract...</p>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-sm font-bold text-slate-800 dark:text-white">Contract not found</p>
        <Link to="/client/contracts" className="px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold">
          Return to Contracts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      <Link
        to="/client/contracts"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Contracts
      </Link>

      {actionSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          {actionSuccess}
        </div>
      )}

      {actionError && (
        <div className="p-4 rounded-2xl bg-[#C62828]/10 border border-[#C62828]/25 text-[#C62828] text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Contract Header */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-600 text-xs font-bold">
                Contract #{contract.id.substring(contract.id.length - 6)}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                contract.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-primary-50 text-primary-600'
              }`}>
                ● {contract.status}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
              {contract.title}
            </h1>
          </div>

          {contract.status !== 'Completed' ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {contract.payment_status === 'Unfunded' && (
                <button
                  onClick={handleFundEscrow}
                  disabled={fundingEscrow}
                  className="px-5 py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] disabled:opacity-60 text-white font-bold text-xs shadow-sm flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  {fundingEscrow ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                  {fundingEscrow ? 'Opening Razorpay...' : 'Fund Escrow via Razorpay'}
                </button>
              )}
              <button
                onClick={handleCompleteContract}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve Project & Release Escrow Payment
              </button>
            </div>
          ) : (
            <button
              onClick={() => setReviewModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md flex items-center gap-2"
            >
              <Star className="w-4 h-4" />
              Rate & Review Freelancer
            </button>
          )}
        </div>

        {/* 3 Metric Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-700/60">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Agreed Project Budget</span>
            <span className="text-xl font-black text-slate-900 dark:text-white">${contract.agreed_budget}</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Payment Escrow</span>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-5 h-5" />
              {contract.payment_status}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Hired Freelancer</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {contract.freelancer?.full_name}
            </span>
          </div>
        </div>
      </div>

      {/* Review Submissions Section */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-accent-500" />
          Submitted Work Deliverables ({contract.submissions?.length || 0})
        </h2>

        {contract.submissions && contract.submissions.length > 0 ? (
          <div className="space-y-4">
            {contract.submissions.map((sub) => (
              <div
                key={sub.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Deliverable Submitted on {new Date(sub.created_at).toLocaleDateString()}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    sub.status === 'Approved'
                      ? 'bg-emerald-50 text-emerald-600'
                      : sub.status === 'Revision Requested'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-primary-50 text-primary-600'
                  }`}>
                    ● {sub.status}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {sub.notes}
                </div>

                {sub.external_link && (
                  <p className="text-xs">
                    <strong className="text-slate-700 dark:text-slate-300">Live Preview Link: </strong>
                    <a href={sub.external_link} target="_blank" rel="noreferrer" className="text-primary-600 font-semibold hover:underline inline-flex items-center gap-1">
                      {sub.external_link} <ExternalLink className="w-3 h-3" />
                    </a>
                  </p>
                )}

                {sub.feedback && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs">
                    <strong>Your Revision Feedback:</strong> {sub.feedback}
                  </div>
                )}

                {/* Approve or Request Revision Actions */}
                {sub.status !== 'Approved' && (
                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      onClick={() => {
                        setSelectedSubmissionId(sub.id);
                        setRevisionFeedback('');
                        setRevisionModalOpen(true);
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Request Revision
                    </button>

                    <button
                      onClick={() => handleApproveSubmission(sub.id)}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      Approve Deliverable
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
            Freelancer has not submitted deliverables yet. You can chat with them anytime to coordinate.
          </p>
        )}
      </div>

      {/* REVISION MODAL */}
      {revisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Request Deliverable Revision
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Provide constructive feedback to guide the freelancer on what changes are needed.
            </p>

            <form onSubmit={handleRequestRevisionSubmit} className="space-y-4">
              <textarea
                rows={4}
                required
                placeholder="e.g. Please update the color contrast on the login screen and check mobile responsive padding..."
                value={revisionFeedback}
                onChange={(e) => setRevisionFeedback(e.target.value)}
                className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRevisionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                >
                  Send Revision Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REVIEW & RATING MODAL */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl animate-in fade-in">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Rate & Review Freelancer
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Leave feedback for {contract.freelancer?.full_name} to celebrate their work!
            </p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold block mb-1">Star Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 text-amber-400 hover:scale-125 transition-transform"
                    >
                      <Star className={`w-6 h-6 ${star <= rating ? 'fill-amber-400' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold block mb-1">Written Review</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Share details about code quality, communication, and punctuality..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  Later
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold"
                >
                  {reviewSubmitting ? 'Publishing...' : 'Publish Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
