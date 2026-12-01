import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  Lock,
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

  const tokenParam = searchParams.get('token') || '';

  const [token, setToken] = useState(tokenParam);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Password strength validation
  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const strengthScore = [hasMinLength, hasUppercase, hasLowercase, hasNumber].filter(Boolean).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!token) {
      setError('Password reset token is required. Please check your reset link.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    if (strengthScore < 4) {
      setError('Password must contain at least 8 characters, uppercase, lowercase, and a number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await resetPassword({
        token,
        new_password: newPassword,
        confirm_password: confirmPassword
      });

      if (res.success) {
        setSuccess(true);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to reset password. The link may have expired or already been used.'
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
            Set New Password
          </h2>
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Create a secure new password for your account
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#258451]/15 text-[#258451] flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="font-bold text-[#292126] dark:text-white text-base">
              Password Reset Successfully!
            </h3>
            <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
              Your new password is now active. All previous sessions have been securely invalidated. You may now sign in with your new credentials.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md shadow-[#A4002B]/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Sign In Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Reset Token (if not in URL, allow user input) */}
            {!tokenParam && (
              <div>
                <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                  Reset Token
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Enter security token"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                  />
                </div>
              </div>
            )}

            {/* New Password */}
            <div>
              <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={loading}
                  placeholder="Min 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  className="absolute right-3 top-3 text-[#756A6D]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  disabled={loading}
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                  className="absolute right-3 top-3 text-[#756A6D]"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password strength checklist */}
            {newPassword && (
              <div className="p-2.5 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <div className="grid grid-cols-2 gap-1 text-[10px] text-[#756A6D]">
                  <span className={hasMinLength ? 'text-[#258451] font-semibold' : ''}>
                    {hasMinLength ? '✓' : '•'} 8+ characters
                  </span>
                  <span className={hasUppercase ? 'text-[#258451] font-semibold' : ''}>
                    {hasUppercase ? '✓' : '•'} 1 uppercase (A-Z)
                  </span>
                  <span className={hasLowercase ? 'text-[#258451] font-semibold' : ''}>
                    {hasLowercase ? '✓' : '•'} 1 lowercase (a-z)
                  </span>
                  <span className={hasNumber ? 'text-[#258451] font-semibold' : ''}>
                    {hasNumber ? '✓' : '•'} 1 number (0-9)
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md shadow-[#A4002B]/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
              {loading ? 'Updating Password...' : 'Reset Password'}
            </button>

            <div className="pt-2 text-center">
              <Link
                to="/login"
                className="text-xs font-semibold text-[#A4002B] hover:underline"
              >
                Return to Sign In
              </Link>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
