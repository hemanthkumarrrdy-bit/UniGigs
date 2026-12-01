import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, Lock, Mail, ArrowLeft, AlertTriangle, Eye, EyeOff, RefreshCw } from 'lucide-react';

export default function AdminLoginPage() {
  const { adminLogin, demoLogin, isAuthenticated, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!authLoading && isAuthenticated && user) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'client') return <Navigate to="/client/dashboard" replace />;
    return <Navigate to="/freelancer/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      await adminLogin(email.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Administrator authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdminDemo = async () => {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      await demoLogin('admin');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Demo admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#1D0B11] via-[#30121B] to-[#450014]">
      <div className="max-w-md w-full space-y-7 bg-[#240C15]/95 border border-[#A4002B]/40 p-8 sm:p-10 rounded-3xl shadow-2xl relative overflow-hidden backdrop-blur-md">

        {/* Decorative Top Accent Glow */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D5B1A0] via-[#A4002B] to-[#D5B1A0]" />

        {/* Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] flex items-center justify-center shadow-lg shadow-[#A4002B]/40 ring-4 ring-[#A4002B]/20">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>

          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#A4002B]/20 border border-[#A4002B]/40 text-[#D5B1A0] text-[10px] font-bold uppercase tracking-widest">
              Restricted Area
            </span>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              UniGigs Admin Portal
            </h2>
            <p className="text-xs text-[#D5B1A0]/80">
              Authorized platform administrators and operations personnel only
            </p>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3.5 rounded-xl bg-[#C62828]/20 border border-[#C62828]/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C62828] shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="text-xs font-semibold text-[#FAF5F2] block mb-1">
              Administrator Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#D5B1A0] absolute left-3.5 top-3" />
              <input
                id="admin-email"
                type="email"
                required
                disabled={loading}
                placeholder="admin@unigigs.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 bg-[#17050B] border border-[#64001D] focus:border-[#A4002B] rounded-xl text-xs text-white placeholder-[#756A6D] focus:outline-none focus:ring-2 focus:ring-[#A4002B]/50"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="text-xs font-semibold text-[#FAF5F2] block mb-1">
              Master Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#D5B1A0] absolute left-3.5 top-3" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                disabled={loading}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-[#17050B] border border-[#64001D] focus:border-[#A4002B] rounded-xl text-xs text-white placeholder-[#756A6D] focus:outline-none focus:ring-2 focus:ring-[#A4002B]/50"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-[#D5B1A0] hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#A4002B] to-[#64001D] hover:from-[#64001D] hover:to-[#450014] text-white font-bold text-xs shadow-lg shadow-[#A4002B]/30 border border-[#D5B1A0]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            {loading ? 'Authenticating...' : 'Sign In as Administrator'}
          </button>
        </form>

        {/* 1-Click Quick Demo Admin Account */}
        <div className="pt-4 border-t border-[#450014] space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#D5B1A0]/70 text-center">
            Verification & Evaluation Access
          </p>
          <button
            type="button"
            onClick={handleQuickAdminDemo}
            disabled={loading}
            className="w-full py-2.5 rounded-xl border border-[#A4002B]/40 bg-[#17050B] hover:bg-[#30121B] text-[#D5B1A0] hover:text-white text-xs font-semibold text-center transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="w-4 h-4 text-[#A4002B]" />
            Instant Super Admin Demo (admin@unigigs.com)
          </button>
        </div>

        {/* Return to Public Marketplace */}
        <div className="text-center pt-2">
          <Link
            to="/"
            className="text-xs text-[#D5B1A0]/70 hover:text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Public UniGigs Marketplace
          </Link>
        </div>

      </div>
    </div>
  );
}
