import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, CheckCircle2, ArrowLeft, RefreshCw, AlertCircle, Info } from 'lucide-react';

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [deliveryInfo, setDeliveryInfo] = useState({ emailSent: false, mode: '', message: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !email.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await forgotPassword(email.trim());
      if (res.success) {
        setSubmitted(true);
        setDeliveryInfo({
          emailSent: Boolean(res.emailSent),
          mode: res.emailDeliveryMode || '',
          message: res.message || ''
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Could not process password reset request.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#30121B] p-7 sm:p-9 rounded-2xl border border-[#E8DAD5] dark:border-[#450014] shadow-lg shadow-[#450014]/5 space-y-6">

      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#292126] dark:text-white">
          Reset your password
        </h1>
        <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0]">
          Enter your email address and we'll send instructions to reset your password.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {submitted ? (
        <div className="space-y-5 py-2 text-center">
          {deliveryInfo.mode === 'not_configured' ? (
            <div className="p-4 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#D5B1A0]/60 dark:border-[#450014] text-left flex items-start gap-2.5 text-xs text-[#756A6D] dark:text-[#D5B1A0]">
              <Info className="w-4 h-4 text-[#A4002B] shrink-0 mt-0.5" />
              <span>
                Email delivery is not configured in this local environment. Configure SMTP settings in <code className="font-mono text-[#292126] dark:text-white">server/.env</code> to send password reset links.
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#258451]/15 text-[#258451] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
                {deliveryInfo.message || 'If an account with that email exists, password reset instructions have been sent.'}
              </p>
            </div>
          )}

          <Link
            to="/login"
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm block text-center transition-colors"
          >
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="forgot-email" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#756A6D] absolute left-3.5 top-3" />
              <input
                id="forgot-email"
                type="email"
                required
                disabled={loading}
                placeholder="name@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
            {loading ? 'Sending...' : 'Send Reset Instructions'}
          </button>

          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="text-xs font-semibold text-[#A4002B] dark:text-[#D5B1A0] hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
