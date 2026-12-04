import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Briefcase,
  Clock,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  Upload,
  ExternalLink,
  ArrowLeft,
  AlertCircle,
  FileCheck,
  Send,
  Loader2
} from 'lucide-react';

export default function FreelancerContractDetail() {
  const { id } = useParams();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);

  // Deliverable submission modal state
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState('');
  const [notes, setNotes] = useState('');
  const [attachmentUrls, setAttachmentUrls] = useState('');
  const [externalLink, setExternalLink] = useState('');
  const [deliverableFile, setDeliverableFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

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

  const handleSubmitDeliverable = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData();
    formData.append('contract_id', id);
    if (selectedMilestoneId) formData.append('milestone_id', selectedMilestoneId);
    formData.append('notes', notes);
    formData.append('attachment_urls', attachmentUrls);
    formData.append('external_link', externalLink);
    if (deliverableFile) {
      formData.append('deliverable_file', deliverableFile);
    }

    try {
      const res = await api.post('/submissions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setSubmitSuccess(true);
        setTimeout(() => {
          setSubmitSuccess(false);
          setSubmitModalOpen(false);
          loadContract();
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto" />
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Loading contract details...</p>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-sm font-bold text-slate-800 dark:text-white">Contract not found</p>
        <Link to="/freelancer/contracts" className="px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold">
          Return to Contracts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      <Link
        to="/freelancer/contracts"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Contracts
      </Link>

      {/* Contract Header Overview */}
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

          <button
            onClick={() => {
              setNotes('');
              setAttachmentUrls('');
              setExternalLink('');
              setDeliverableFile(null);
              setSelectedMilestoneId(contract.milestones?.[0]?.id || '');
              setSubmitModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-500/20 flex items-center gap-2 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Submit Work Deliverable
          </button>
        </div>

        {/* 3 Metric Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-700/60">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Agreed Budget</span>
            <span className="text-xl font-black text-slate-900 dark:text-white">${contract.agreed_budget}</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Contract Escrow</span>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-5 h-5" />
              {contract.payment_status}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Client</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {contract.client?.company_name || contract.client?.full_name}
            </span>
          </div>
        </div>
      </div>

      {/* Milestones Breakdown */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-primary-500" />
          Project Milestones & Deliverables
        </h2>

        <div className="space-y-4">
          {contract.milestones?.map((m, idx) => (
            <div
              key={m.id}
              className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-primary-600 uppercase">
                  Milestone #{idx + 1}
                </span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {m.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {m.description}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Amount</span>
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">
                    ${m.amount}
                  </span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  m.status === 'Approved'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600'
                    : m.status === 'Submitted'
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600'
                    : 'bg-primary-50 dark:bg-primary-950/40 text-primary-600'
                }`}>
                  {m.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Work Submissions & Client Feedback History */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-accent-500" />
          Submission & Client Review History ({contract.submissions?.length || 0})
        </h2>

        {contract.submissions && contract.submissions.length > 0 ? (
          <div className="space-y-4">
            {contract.submissions.map((sub) => (
              <div
                key={sub.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Submitted on {new Date(sub.created_at).toLocaleDateString()}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    sub.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {sub.status}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {sub.notes}
                </p>

                {sub.external_link && (
                  <p className="text-xs">
                    <strong className="text-slate-700 dark:text-slate-300">Live Preview: </strong>
                    <a href={sub.external_link} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline inline-flex items-center gap-1 font-semibold">
                      {sub.external_link} <ExternalLink className="w-3 h-3" />
                    </a>
                  </p>
                )}

                {sub.feedback && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-200">
                    <strong className="block mb-0.5">Client Feedback / Notes:</strong>
                    {sub.feedback}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
            No work deliverables submitted yet. Click "Submit Work Deliverable" when ready.
          </p>
        )}
      </div>

      {/* SUBMISSION MODAL */}
      {submitModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-5 shadow-2xl animate-in fade-in zoom-in-95">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Submit Deliverable for Review
              </h3>
              <button onClick={() => setSubmitModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                ✕
              </button>
            </div>

            {submitSuccess ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">Deliverable Sent!</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">The client will review your submission and release milestone funds.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitDeliverable} className="space-y-4">
                
                {contract.milestones && contract.milestones.length > 0 && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Target Milestone
                    </label>
                    <select
                      value={selectedMilestoneId}
                      onChange={(e) => setSelectedMilestoneId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                    >
                      {contract.milestones.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title} (${m.amount})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Submission Notes & Summary
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe what has been completed, test instructions, or notes for the client..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Live Demo / GitHub / Figma URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://preview.vercel.app or https://github.com/..."
                    value={externalLink}
                    onChange={(e) => setExternalLink(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Attach ZIP or Deliverable File (Optional)
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setDeliverableFile(e.target.files[0])}
                    className="text-xs text-slate-500 dark:text-slate-400"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmitModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold shadow-md shadow-primary-500/20"
                  >
                    {submitting ? 'Submitting...' : 'Send Deliverable'}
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
