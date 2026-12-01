import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  Lock,
  Mail,
  Eye,
  EyeOff,
  RefreshCw,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

export default function LoginPage() {
  const { login, demoLogin, isAuthenticated, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const from = location.state?.from?.pathname || null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [error, setError] = useState(
    searchParams.get('expired') ? 'Your session has expired. Please sign in again.' : ''
  );

  // Redirect already authenticated users to their role dashboard
  if (!authLoading && isAuthenticated && user) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'client') return <Navigate to="/client/dashboard" replace />;
    return <Navigate to="/freelancer/dashboard" replace />;
  }

  const navigateAfterLogin = (loggedInUser) => {
    if (from) {
      if (from.startsWith('/client') && loggedInUser.role === 'client') {
        return navigate(from, { replace: true });
      }
      if (from.startsWith('/freelancer') && loggedInUser.role === 'freelancer') {
        return navigate(from, { replace: true });
      }
    }

    if (loggedInUser.role === 'client') navigate('/client/dashboard', { replace: true });
    else navigate('/freelancer/dashboard', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!email.trim() || !password) {
      setError('Please provide your email address and password.');
      return;
    }

    setLoading(true);
    setError('');
    setUnverifiedEmail('');

    try {
      const loggedInUser = await login(email.trim(), password, rememberMe);
      navigateAfterLogin(loggedInUser);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'EMAIL_NOT_VERIFIED') {
        setUnverifiedEmail(email.trim());
      }
      setError(
        err.response?.data?.message ||
        err.message ||
        'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role) => {
    if (loading) return;
    setLoading(true);
    setError('');
    setUnverifiedEmail('');

    try {
      const loggedInUser = await demoLogin(role);
      navigateAfterLogin(loggedInUser);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Demo sign in failed.');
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
            Welcome Back
          </h2>
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Sign in as a Student Freelancer or Client / Business
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3.5 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {unverifiedEmail && (
              <Link
                to={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                className="inline-flex items-center gap-1 font-bold text-[#A4002B] hover:underline pl-6"
              >
                Verify or resend verification link
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                disabled={loading}
                placeholder="you@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B] disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="login-password" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2]">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs text-[#A4002B] font-medium hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                disabled={loading}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B] disabled:opacity-50"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-[#756A6D] hover:text-[#292126] dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-[#A4002B] focus:ring-[#A4002B] border-[#E8DAD5] cursor-pointer"
              />
              <span className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
                Remember me for 30 days
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md shadow-[#A4002B]/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* 1-Click Quick Demo Accounts (Freelancer & Client only) */}
        <div className="pt-4 border-t border-[#E8DAD5] dark:border-[#450014] space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#756A6D] text-center">
            Instant 1-Click Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleQuickDemo('freelancer')}
              disabled={loading}
              className="p-2.5 rounded-xl border border-[#E8DAD5] dark:border-[#450014] bg-[#FAF5F2] dark:bg-[#1D0B11] hover:bg-[#E9D3C9] dark:hover:bg-[#450014] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-semibold text-center transition-colors shadow-sm cursor-pointer disabled:opacity-50"
            >
              🎓 Student Freelancer
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('client')}
              disabled={loading}
              className="p-2.5 rounded-xl border border-[#E8DAD5] dark:border-[#450014] bg-[#FAF5F2] dark:bg-[#1D0B11] hover:bg-[#E9D3C9] dark:hover:bg-[#450014] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-semibold text-center transition-colors shadow-sm cursor-pointer disabled:opacity-50"
            >
              💼 Client / Business
            </button>
          </div>
        </div>

        {/* Signup Redirect */}
        <div className="text-center pt-1">
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-semibold text-[#A4002B] hover:underline">
              Create an account
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
