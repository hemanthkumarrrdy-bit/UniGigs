import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, CheckCircle2, AlertCircle, ArrowRight, RefreshCw, KeyRound } from 'lucide-react';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyEmail, resendVerification, user } = useAuth();

  const navState = location.state || {};
  const emailParam = searchParams.get('email') || navState.email || user?.email || '';
  const codeParam = searchParams.get('code') || searchParams.get('otp') || '';

  const [email, setEmail] = useState(emailParam);
  const [otp, setOtp] = useState(codeParam);
  const [status, setStatus] = useState('pending');
  const [verifiedRole, setVerifiedRole] = useState(user?.role || 'freelancer');
  const [message, setMessage] = useState(navState.message || '');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState(null);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (verifying) return;

    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();
    if (!cleanEmail || cleanOtp.length < 6) {
      setError('Enter your email address and the 6-digit verification code.');
      return;
    }

    setVerifying(true);
    setError('');

    try {
      const res = await verifyEmail({ email: cleanEmail, otp: cleanOtp });
      const role = res.user?.role || 'freelancer';
      setVerifiedRole(role);
      setStatus('success');
      setMessage(res.message || 'Your email has been verified and you are now signed in.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Invalid or expired verification code. Please check the 6-digit code and try again.'
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resending || !email.trim()) {
      if (!email.trim()) setError('Enter your email address first to resend the code.');
      return;
    }

    setResending(true);
    setResendStatus(null);
    setError('');

    try {
      const res = await resendVerification(email.trim());
      setResendStatus({
        type: 'success',
        text: res.message || `A new 6-digit verification code has been sent to ${email.trim()}.`
      });
    } catch (err) {
      setResendStatus({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Could not resend verification code.'
      });
    } finally {
      setResending(false);
    }
  };

  const handleContinue = () => {
    if (verifiedRole === 'admin') navigate('/admin/dashboard', { replace: true });
    else if (verifiedRole === 'client') navigate('/client/dashboard', { replace: true });
    else navigate('/freelancer/dashboard', { replace: true });
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#30121B] p-7 sm:p-9 rounded-2xl border border-[#E8DAD5] dark:border-[#450014] shadow-lg shadow-[#450014]/5 text-center space-y-6">
      {status === 'success' ? (
        <div className="space-y-5 py-2">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#258451]/15 text-[#258451] flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#292126] dark:text-white">Email verified</h1>
            <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0]">{message}</p>
          </div>
          <button
            type="button"
            onClick={handleContinue}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Continue to Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#292126] dark:text-white">
              Verify your email
            </h1>
            <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
              {email
                ? <>Enter the 6-digit verification code sent to <span className="font-semibold text-[#292126] dark:text-white">{email}</span>.</>
                : 'Enter your email address and the 6-digit verification code sent to your inbox.'}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs text-left flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resendStatus && (
            <div
              className={`p-3 rounded-xl text-xs text-left border ${
                resendStatus.type === 'success'
                  ? 'bg-[#258451]/10 text-[#258451] border-[#258451]/20'
                  : 'bg-[#C62828]/10 text-[#C62828] border-[#C62828]/20'
              }`}
            >
              {resendStatus.text}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4 text-left">
            <div className="space-y-1.5">
              <label htmlFor="verify-email" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
                <input
                  id="verify-email"
                  type="email"
                  required
                  disabled={verifying}
                  placeholder="name@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="verify-otp" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
                6-digit verification code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
                <input
                  id="verify-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  disabled={verifying}
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full pl-10 pr-3.5 py-2.5 tracking-[0.25em] font-mono bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {verifying && <RefreshCw className="w-4 h-4 animate-spin" />}
              {verifying ? 'Verifying...' : 'Verify Email'}
            </button>

            <button
              type="button"
              onClick={handleResend}
              disabled={resending || verifying}
              className="w-full py-2 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] hover:bg-[#E9D3C9]/60 dark:hover:bg-[#450014]/60 text-[#A4002B] dark:text-[#D5B1A0] border border-[#E8DAD5] dark:border-[#450014] font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {resending && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              {resending ? 'Sending code...' : 'Resend 6-digit code'}
            </button>
          </form>
        </div>
      )}

      <div className="pt-4 border-t border-[#E8DAD5] dark:border-[#450014]">
        <Link to="/login" className="text-xs font-semibold text-[#A4002B] dark:text-[#D5B1A0] hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
