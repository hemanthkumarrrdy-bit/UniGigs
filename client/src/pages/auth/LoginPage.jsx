import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Lock, Mail, ArrowRight, ShieldCheck, UserCheck, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get('expired') ? 'Your session has expired. Please log in again.' : ''
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'client') navigate('/client/dashboard');
      else navigate('/freelancer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role) => {
    setLoading(true);
    setError('');
    try {
      const user = await demoLogin(role);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'client') navigate('/client/dashboard');
      else navigate('/freelancer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF5F2] dark:bg-[#1D0B11]">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-[#30121B] p-8 rounded-3xl border border-[#E8DAD5] dark:border-[#450014] shadow-xl">
        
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
            Welcome back
          </h2>
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Sign in to access your projects, messages, and earnings
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                type="email"
                required
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2]">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs text-[#A4002B] hover:underline">
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md shadow-[#A4002B]/20 transition-all"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* 1-Click Quick Demo Accounts Box */}
        <div className="pt-4 border-t border-[#E8DAD5] dark:border-[#450014] space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#756A6D] text-center">
            Instant 1-Click Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleQuickDemo('freelancer')}
              disabled={loading}
              className="p-2.5 rounded-xl border border-[#E8DAD5] dark:border-[#450014] bg-[#FAF5F2] dark:bg-[#1D0B11] hover:bg-[#E9D3C9] dark:hover:bg-[#450014] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-semibold text-center transition-colors shadow-sm"
            >
              🎓 Student Freelancer
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('client')}
              disabled={loading}
              className="p-2.5 rounded-xl border border-[#E8DAD5] dark:border-[#450014] bg-[#FAF5F2] dark:bg-[#1D0B11] hover:bg-[#E9D3C9] dark:hover:bg-[#450014] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-semibold text-center transition-colors shadow-sm"
            >
              💼 Client / Business
            </button>
          </div>
        </div>

        {/* Signup Redirect & Admin Access Link */}
        <div className="text-center space-y-2 pt-1">
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-semibold text-[#A4002B] hover:underline">
              Create an account
            </Link>
          </p>
          <p className="text-[11px] text-[#756A6D]/80 dark:text-[#D5B1A0]/70">
            System Administrator?{' '}
            <Link to="/admin/login" className="text-[#A4002B] dark:text-[#D5B1A0] font-medium hover:underline inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 inline" />
              Secure Portal
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
