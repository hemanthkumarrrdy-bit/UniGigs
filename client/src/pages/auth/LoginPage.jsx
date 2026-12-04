import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, Eye, EyeOff, RefreshCw, AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login, loginWithOAuth, isAuthenticated, user, loading: authLoading, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const from = location.state?.from?.pathname || null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthProvider, setOauthProvider] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [error, setError] = useState(
    searchParams.get('expired') ? 'Your session expired. Please sign in again.' : ''
  );

  const displayedError = error || authError;

  if (!authLoading && isAuthenticated && user) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'client') return <Navigate to="/client/dashboard" replace />;
    return <Navigate to="/freelancer/dashboard" replace />;
  }

  const handleOAuth = async (provider) => {
    if (loading || oauthProvider) return;
    setError('');
    clearAuthError?.();
    setOauthProvider(provider);
    try {
      await loginWithOAuth(provider);
    } catch (err) {
      setError(err.message || `Could not sign in with ${provider}.`);
      setOauthProvider('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    setError('');
    setUnverifiedEmail('');

    try {
      const loggedInUser = await login(email.trim(), password, rememberMe);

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
    } catch (err) {
      if (err.code === 'EMAIL_NOT_VERIFIED' || err.response?.data?.code === 'EMAIL_NOT_VERIFIED') {
        setUnverifiedEmail(email.trim());
      }
      setError(
        err.response?.data?.message ||
        err.message ||
        'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#30121B] p-7 sm:p-9 rounded-2xl border border-[#E8DAD5] dark:border-[#450014] shadow-lg shadow-[#450014]/5 space-y-6">

      {/* Heading */}
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#292126] dark:text-white">
          Sign in to UniGigs
        </h1>
        <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0]">
          Enter your details to access your account.
        </p>
      </div>

      {/* Error Alert */}
      {displayedError && (
        <div className="p-3.5 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] dark:text-rose-400 text-xs space-y-1.5">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{displayedError}</span>
          </div>
          {unverifiedEmail && (
            <Link
              to={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
              className="inline-flex items-center gap-1 font-semibold text-[#A4002B] dark:text-[#D5B1A0] hover:underline pl-6"
            >
              Verify email address
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
            Email address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              disabled={loading}
              placeholder="name@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white placeholder-[#756A6D]/70 focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B] transition-colors disabled:opacity-50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2]">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs font-medium text-[#A4002B] dark:text-[#D5B1A0] hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              disabled={loading}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white placeholder-[#756A6D]/70 dark:placeholder-[#D5B1A0]/60 focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B] transition-colors disabled:opacity-50"
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#292126] dark:hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded text-[#A4002B] focus:ring-[#A4002B] border-[#E8DAD5] cursor-pointer"
          />
          <span className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Keep me signed in for 30 days
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm shadow-[#A4002B]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      {/* OAuth Sign In */}
      <div className="space-y-3">
        <div className="relative flex items-center">
          <div className="flex-grow border-t border-[#E8DAD5] dark:border-[#450014]" />
          <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-[#756A6D] dark:text-[#D5B1A0]">
            Or continue with
          </span>
          <div className="flex-grow border-t border-[#E8DAD5] dark:border-[#450014]" />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={loading || Boolean(oauthProvider)}
            onClick={() => handleOAuth('google')}
            className="py-2 px-3 rounded-xl border border-[#E8DAD5] dark:border-[#450014] bg-[#FAF5F2]/60 dark:bg-[#1D0B11] hover:bg-[#E9D3C9]/50 dark:hover:bg-[#450014]/60 text-xs font-semibold text-[#292126] dark:text-white transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            {oauthProvider === 'google' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            {oauthProvider === 'google' ? 'Connecting...' : 'Google'}
          </button>
          <button
            type="button"
            disabled={loading || Boolean(oauthProvider)}
            onClick={() => handleOAuth('github')}
            className="py-2 px-3 rounded-xl border border-[#E8DAD5] dark:border-[#450014] bg-[#FAF5F2]/60 dark:bg-[#1D0B11] hover:bg-[#E9D3C9]/50 dark:hover:bg-[#450014]/60 text-xs font-semibold text-[#292126] dark:text-white transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            {oauthProvider === 'github' && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            {oauthProvider === 'github' ? 'Connecting...' : 'GitHub'}
          </button>
        </div>
      </div>

      {/* Footer Link */}
      <div className="pt-4 border-t border-[#E8DAD5] dark:border-[#450014] text-center">
        <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
          New to UniGigs?{' '}
          <Link to="/register" className="font-semibold text-[#A4002B] dark:text-white hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
