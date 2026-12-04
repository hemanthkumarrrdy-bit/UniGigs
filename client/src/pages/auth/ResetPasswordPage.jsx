import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Lock,
  Mail,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  KeyRound,
  ArrowRight
} from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const emailParam = searchParams.get('email') || '';
  const codeParam = searchParams.get('code') || searchParams.get('token') || '';

  const [email, setEmail] = useState(emailParam);
  const [code, setCode] = useState(codeParam);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const strengthScore = [hasMinLength, hasUppercase, hasLowercase, hasNumber].filter(Boolean).length;

  const getStrengthMeta = () => {
    if (!newPassword) return { text: '', color: 'bg-transparent', width: '0%', textColor: '' };
    if (strengthScore <= 2) return { text: 'Weak', color: 'bg-[#C62828]', width: '33%', textColor: 'text-[#C62828]' };
    if (strengthScore === 3) return { text: 'Fair', color: 'bg-[#D69A32]', width: '66%', textColor: 'text-[#D69A32]' };
    return { text: 'Strong', color: 'bg-[#258451]', width: '100%', textColor: 'text-[#258451]' };
  };

  const strengthMeta = getStrengthMeta();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }

    if (!code.trim() || code.trim().length < 6) {
      setError('Enter the 6-digit password reset code sent to your email.');
      return;
    }

    if (strengthScore < 4) {
      setError('Password must be 8+ characters and include uppercase, lowercase, and a number.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await resetPassword({
        email: email.trim(),
        code: code.trim(),
        new_password: newPassword
      });

      if (res.success) {
        setSuccess(true);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Reset code is invalid or has expired.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#30121B] p-7 sm:p-9 rounded-2xl border border-[#E8DAD5] dark:border-[#450014] shadow-lg shadow-[#450014]/5 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#292126] dark:text-white">
          Set new password
        </h1>
        <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0]">
          Enter your 6-digit reset code and choose a strong password.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success ? (
        <div className="space-y-5 py-2 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#258451]/15 text-[#258451] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-[#292126] dark:text-white">
              Password updated
            </h2>
            <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
              Your password has been reset. You can now sign in with your new credentials.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Sign In
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reset-email" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
              <input
                id="reset-email"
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

          <div className="space-y-1.5">
            <label htmlFor="reset-code" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
              6-digit reset code
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
              <input
                id="reset-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                disabled={loading}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full pl-10 pr-3.5 py-2.5 tracking-[0.25em] font-mono bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reset-password" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
              New password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
              <input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                required
                disabled={loading}
                placeholder="Min 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#292126] dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reset-confirm" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
              Confirm new password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
              <input
                id="reset-confirm"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                disabled={loading}
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-3 text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#292126] dark:hover:text-white"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {newPassword && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#756A6D] dark:text-[#D5B1A0]">
                  {strengthScore < 4 ? 'Use 8+ chars with uppercase, lowercase & number' : 'Password meets all requirements'}
                </span>
                <span className={`font-semibold ${strengthMeta.textColor}`}>{strengthMeta.text}</span>
              </div>
              <div className="h-1 w-full bg-[#E8DAD5] dark:bg-[#450014] rounded-full overflow-hidden">
                <div
                  className={`h-full ${strengthMeta.color} transition-all duration-300`}
                  style={{ width: strengthMeta.width }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
            {loading ? 'Updating...' : 'Reset Password'}
          </button>

          <div className="pt-2 text-center">
            <Link to="/forgot-password" className="text-xs font-semibold text-[#A4002B] dark:text-[#D5B1A0] hover:underline">
              Request a new code
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
