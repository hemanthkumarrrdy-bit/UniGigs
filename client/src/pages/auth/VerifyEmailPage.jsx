import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, CheckCircle2, AlertCircle, ArrowRight, RefreshCw, Briefcase, ServerCrash } from 'lucide-react';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyEmail, resendVerification, user } = useAuth();

  const navState = location.state || {};
  const tokenParam = searchParams.get('token');
  const emailParam = searchParams.get('email') || navState.email || user?.email || '';

  const [email, setEmail] = useState(emailParam);
  const [status, setStatus] = useState(tokenParam ? 'verifying' : 'pending');
  const [message, setMessage] = useState(navState.message || '');
  const [emailSent, setEmailSent] = useState(navState.emailSent);
  const [emailDeliveryMode, setEmailDeliveryMode] = useState(navState.emailDeliveryMode || '');
  const [requiredEnvVars, setRequiredEnvVars] = useState(navState.requiredEnvVars || []);
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState(null);

  // Verify token automatically if ?token= is present in URL
  useEffect(() => {
    if (!tokenParam) return;

    let isMounted = true;
    setStatus('verifying');
    setMessage('Validating your verification token...');

    verifyEmail(tokenParam)
      .then((res) => {
        if (isMounted) {
          setStatus('success');
          setMessage(res.message || 'Email verified successfully!');
        }
      })
      .catch((err) => {
        if (isMounted) {
          setStatus('error');
          setMessage(err.response?.data?.message || err.message || 'Invalid or expired verification link.');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [tokenParam, verifyEmail]);

  const handleResend = async (e) => {
    if (e) e.preventDefault();
    if (!email.trim()) {
      setResendStatus({ type: 'error', text: 'Please enter your email address.' });
      return;
    }

    setResending(true);
    setResendStatus(null);

    try {
      const res = await resendVerification(email.trim());
      setEmailSent(res.emailSent);
      setEmailDeliveryMode(res.emailDeliveryMode || '');
      if (res.requiredEnvVars) setRequiredEnvVars(res.requiredEnvVars);

      if (res.alreadyVerified) {
        setStatus('success');
        setMessage(res.message);
      } else if (res.emailSent === false) {
        setResendStatus({
          type: 'warning',
          text: res.message || 'SMTP email delivery is not configured on this server.'
        });
      } else {
        setResendStatus({
          type: 'success',
          text: res.message || 'A new verification link has been sent to your email.'
        });
      }
    } catch (err) {
      setResendStatus({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Failed to request verification email.'
      });
    } finally {
      setResending(false);
    }
  };

  const smtpMissing = emailDeliveryMode === 'not_configured' || emailSent === false;

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF5F2] dark:bg-[#1D0B11]">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-[#30121B] p-8 rounded-3xl border border-[#E8DAD5] dark:border-[#450014] shadow-xl text-center">

        {/* Brand Logo Header */}
        <div className="space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] flex items-center justify-center shadow-md">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-[#A4002B] to-[#64001D] bg-clip-text text-transparent">
              UniGigs
            </span>
          </Link>
        </div>

        {/* 1. VERIFYING */}
        {status === 'verifying' && (
          <div className="space-y-4 py-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-[#A4002B] animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-[#292126] dark:text-white">
              Verifying Email...
            </h2>
            <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
              Securely verifying your single-use verification token.
            </p>
          </div>
        )}

        {/* 2. SUCCESS */}
        {status === 'success' && (
          <div className="space-y-5 py-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#258451]/15 text-[#258451] flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#292126] dark:text-white">
                Email Verified!
              </h2>
              <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] mt-2 leading-relaxed">
                {message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md shadow-[#A4002B]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Sign In to Your Account
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 3. ERROR / EXPIRED */}
        {status === 'error' && (
          <div className="space-y-5 py-2">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#C62828]/15 text-[#C62828] flex items-center justify-center">
              <AlertCircle className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#292126] dark:text-white">
                Verification Failed
              </h2>
              <p className="text-xs text-[#C62828] mt-1 font-medium">
                {message}
              </p>
            </div>

            <form onSubmit={handleResend} className="space-y-3 pt-2 text-left">
              <div>
                <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                  Account Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="you@campus.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                  />
                </div>
              </div>

              {resendStatus && (
                <div
                  className={`p-3 rounded-xl text-xs border ${
                    resendStatus.type === 'success'
                      ? 'bg-[#258451]/10 text-[#258451] border-[#258451]/20'
                      : resendStatus.type === 'warning'
                      ? 'bg-[#D69A32]/10 text-[#292126] dark:text-[#FAF5F2] border-[#D69A32]/30'
                      : 'bg-[#C62828]/10 text-[#C62828] border-[#C62828]/20'
                  }`}
                >
                  {resendStatus.text}
                </div>
              )}

              <button
                type="submit"
                disabled={resending}
                className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {resending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                {resending ? 'Sending...' : 'Request New Verification Link'}
              </button>
            </form>
          </div>
        )}

        {/* 4. PENDING */}
        {status === 'pending' && (
          <div className="space-y-5 py-2">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] text-[#A4002B] flex items-center justify-center shadow-sm">
              {smtpMissing ? <ServerCrash className="w-8 h-8 text-[#D69A32]" /> : <Mail className="w-8 h-8" />}
            </div>

            {smtpMissing ? (
              <div className="space-y-3 text-left p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#D69A32]/40">
                <h2 className="text-lg font-bold text-[#292126] dark:text-white text-center">
                  Account Created (SMTP Not Configured)
                </h2>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
                  Your account for <span className="font-semibold text-[#292126] dark:text-white">{email || 'your email'}</span> was created,
                  but no verification email was sent because transactional email (SMTP) is not configured in this environment.
                </p>
                <div className="text-[11px] text-[#292126] dark:text-[#FAF5F2] space-y-1">
                  <p className="font-bold text-[#A4002B]">Required Environment Variables (see .env.example):</p>
                  <code className="block p-2 rounded-lg bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] font-mono text-[10px]">
                    {(requiredEnvVars.length ? requiredEnvVars : ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM', 'CLIENT_URL']).join(', ')}
                  </code>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-[#292126] dark:text-white">
                  Verify Your Email
                </h2>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] mt-2 leading-relaxed">
                  {emailSent
                    ? <>We have sent an account verification link to <span className="font-semibold text-[#292126] dark:text-white">{email}</span>. Click the link in your inbox to activate your account.</>
                    : <>Enter your email address below to request a verification email once SMTP delivery is configured.</>}
                </p>
              </div>
            )}

            <form onSubmit={handleResend} className="space-y-3 text-left pt-1">
              <div>
                <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="you@campus.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                  />
                </div>
              </div>

              {resendStatus && (
                <div
                  className={`p-3 rounded-xl text-xs border ${
                    resendStatus.type === 'success'
                      ? 'bg-[#258451]/10 text-[#258451] border-[#258451]/20'
                      : resendStatus.type === 'warning'
                      ? 'bg-[#D69A32]/10 text-[#292126] dark:text-[#FAF5F2] border-[#D69A32]/30'
                      : 'bg-[#C62828]/10 text-[#C62828] border-[#C62828]/20'
                  }`}
                >
                  {resendStatus.text}
                </div>
              )}

              <button
                type="submit"
                disabled={resending}
                className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {resending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                {resending ? 'Sending...' : 'Resend Verification Email'}
              </button>
            </form>
          </div>
        )}

        <div className="pt-2 border-t border-[#E8DAD5] dark:border-[#450014]">
          <Link
            to="/login"
            className="text-xs font-semibold text-[#A4002B] hover:underline inline-flex items-center gap-1"
          >
            Return to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
}
