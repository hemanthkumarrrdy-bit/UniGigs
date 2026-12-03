import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, CheckCircle2, AlertCircle, ArrowRight, RefreshCw, Info } from 'lucide-react';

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
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState(null);

  useEffect(() => {
    if (!tokenParam) return;

    let isMounted = true;
    setStatus('verifying');
    setMessage('Validating your verification link...');

    verifyEmail(tokenParam)
      .then((res) => {
        if (isMounted) {
          setStatus('success');
          setMessage(res.message || 'Your email address has been verified.');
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
    e.preventDefault();
    if (resending || !email.trim()) return;

    setResending(true);
    setResendStatus(null);

    try {
      const res = await resendVerification(email.trim());
      setEmailSent(res.emailSent);
      setEmailDeliveryMode(res.emailDeliveryMode || '');

      if (res.alreadyVerified) {
        setStatus('success');
        setMessage(res.message);
      } else if (res.emailSent === false) {
        setResendStatus({
          type: 'notice',
          text: 'Email delivery is not configured in this environment. Configure SMTP in server/.env to dispatch verification emails.'
        });
      } else {
        setResendStatus({
          type: 'success',
          text: res.message || 'A new verification link has been sent.'
        });
      }
    } catch (err) {
      setResendStatus({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Could not process request.'
      });
    } finally {
      setResending(false);
    }
  };

  const smtpMissing = emailDeliveryMode === 'not_configured' || emailSent === false;

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#30121B] p-7 sm:p-9 rounded-2xl border border-[#E8DAD5] dark:border-[#450014] shadow-lg shadow-[#450014]/5 text-center space-y-6">

      {status === 'verifying' && (
        <div className="space-y-4 py-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FAF5F2] dark:bg-[#1D0B11] flex items-center justify-center">
            <RefreshCw className="w-6 h-6 text-[#A4002B] animate-spin" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-[#292126] dark:text-white">Verifying email...</h1>
            <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">Please wait a moment.</p>
          </div>
        </div>
      )}

      {status === 'success' && (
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
            onClick={() => navigate('/login')}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Continue to Sign In
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {(status === 'pending' || status === 'error') && (
        <div className="space-y-5">
          <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center ${
            status === 'error'
              ? 'bg-[#C62828]/15 text-[#C62828]'
              : 'bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B]'
          }`}>
            {status === 'error' ? <AlertCircle className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#292126] dark:text-white">
              {status === 'error' ? 'Verification failed' : 'Verify your email'}
            </h1>
            <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
              {status === 'error'
                ? message
                : emailSent
                ? <>We sent a verification link to <span className="font-semibold text-[#292126] dark:text-white">{email}</span>.</>
                : 'Enter your email address to request a verification link.'}
            </p>
          </div>

          {smtpMissing && status === 'pending' && (
            <div className="p-3.5 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#D5B1A0]/60 dark:border-[#450014] text-left flex items-start gap-2.5 text-xs text-[#756A6D] dark:text-[#D5B1A0]">
              <Info className="w-4 h-4 text-[#A4002B] shrink-0 mt-0.5" />
              <span>
                Your account was created, but email delivery is not configured in this local environment. Configure SMTP variables in <code className="font-mono text-[#292126] dark:text-white">server/.env</code> to send verification emails.
              </span>
            </div>
          )}

          <form onSubmit={handleResend} className="space-y-3 text-left">
            <div className="relative">
              <Mail className="w-4 h-4 text-[#756A6D] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                placeholder="name@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
              />
            </div>

            {resendStatus && (
              <div
                className={`p-3 rounded-xl text-xs border ${
                  resendStatus.type === 'success'
                    ? 'bg-[#258451]/10 text-[#258451] border-[#258451]/20'
                    : resendStatus.type === 'notice'
                    ? 'bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#756A6D] dark:text-[#D5B1A0] border-[#D5B1A0]/60'
                    : 'bg-[#C62828]/10 text-[#C62828] border-[#C62828]/20'
                }`}
              >
                {resendStatus.text}
              </div>
            )}

            <button
              type="submit"
              disabled={resending}
              className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {resending && <RefreshCw className="w-4 h-4 animate-spin" />}
              {resending ? 'Sending...' : 'Resend Verification Link'}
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
