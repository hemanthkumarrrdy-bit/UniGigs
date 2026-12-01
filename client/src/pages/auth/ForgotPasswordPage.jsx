import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Mail, CheckCircle2, ArrowLeft, RefreshCw, AlertCircle, ServerCrash } from 'lucide-react';

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [deliveryInfo, setDeliveryInfo] = useState({ emailSent: false, mode: '', message: '', requiredEnvVars: [] });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!email.trim()) {
      setError('Please provide your email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await forgotPassword(email.trim());
      if (res.success) {
        setSubmitted(true);
        setDeliveryInfo({
          emailSent: Boolean(res.emailSent),
          mode: res.emailDeliveryMode || '',
          message: res.message || '',
          requiredEnvVars: res.requiredEnvVars || []
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to process password reset request.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF5F2] dark:bg-[#1D0B11]">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-[#30121B] p-8 rounded-3xl border border-[#E8DAD5] dark:border-[#450014] shadow-xl">

        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] flex items-center justify-center shadow-md">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-[#A4002B] to-[#64001D] bg-clip-text text-transparent">
              UniGigs
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-[#292126] dark:text-white">
            Forgot Password
          </h2>
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Enter your registered email to receive password recovery instructions
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="space-y-4 text-center py-2">
            {deliveryInfo.mode === 'not_configured' ? (
              <div className="space-y-3 text-left p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#D69A32]/40">
                <div className="flex justify-center">
                  <ServerCrash className="w-10 h-10 text-[#D69A32]" />
                </div>
                <h3 className="font-bold text-[#292126] dark:text-white text-base text-center">
                  Email Delivery Not Configured
                </h3>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
                  {deliveryInfo.message} Configure SMTP variables in <code className="font-mono">server/.env</code> (see <code className="font-mono">.env.example</code>) to send reset links:
                </p>
                <code className="block p-2 rounded-lg bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] font-mono text-[10px] text-[#A4002B]">
                  {(deliveryInfo.requiredEnvVars.length ? deliveryInfo.requiredEnvVars : ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM', 'CLIENT_URL']).join(', ')}
                </code>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 mx-auto rounded-full bg-[#258451]/15 text-[#258451] flex items-center justify-center shadow-sm">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="font-bold text-[#292126] dark:text-white text-base">
                  Check Your Inbox
                </h3>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
                  {deliveryInfo.message || 'If an account with that email exists, password reset instructions have been sent.'}
                </p>
              </>
            )}

            <div className="pt-2">
              <Link
                to="/login"
                className="w-full py-2.5 rounded-xl border border-[#E8DAD5] dark:border-[#450014] text-[#A4002B] hover:bg-[#FAF5F2] text-xs font-bold block text-center transition-colors"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  disabled={loading}
                  placeholder="you@campus.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md shadow-[#A4002B]/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
              {loading ? 'Processing Request...' : 'Send Reset Link'}
            </button>

            <div className="pt-2 text-center">
              <Link
                to="/login"
                className="text-xs font-semibold text-[#A4002B] hover:underline inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Return to Sign In
              </Link>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
