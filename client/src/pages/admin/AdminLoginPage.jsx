import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, Lock, Mail, ArrowLeft, AlertTriangle, Eye, EyeOff, RefreshCw } from 'lucide-react';

export default function AdminLoginPage() {
  const { adminLogin, isAuthenticated, user, loading: authLoading } = useAuth();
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

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#1D0B11] via-[#30121B] to-[#450014]">
      <div className="max-w-md w-full space-y-6 bg-[#240C15]/95 border border-[#A4002B]/40 p-8 sm:p-9 rounded-2xl shadow-2xl relative overflow-hidden backdrop-blur-md">

        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#D5B1A0] via-[#A4002B] to-[#D5B1A0]" />

        <div className="text-center space-y-2.5">
          <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] flex items-center justify-center shadow-lg shadow-[#A4002B]/40">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            UniGigs Admin Portal
          </h1>
          <p className="text-xs text-[#D5B1A0]/80">
            Authorized platform administrators only
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#C62828]/20 border border-[#C62828]/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C62828] shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="text-xs font-semibold text-[#FAF5F2] block">
              Administrator email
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
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#17050B] border border-[#64001D] focus:border-[#A4002B] rounded-xl text-sm text-white placeholder-[#756A6D] focus:outline-none focus:ring-2 focus:ring-[#A4002B]/40"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="text-xs font-semibold text-[#FAF5F2] block">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#D5B1A0] absolute left-3.5 top-3" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                disabled={loading}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-[#17050B] border border-[#64001D] focus:border-[#A4002B] rounded-xl text-sm text-white placeholder-[#756A6D] focus:outline-none focus:ring-2 focus:ring-[#A4002B]/40"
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
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#64001D] text-white font-semibold text-sm shadow-lg shadow-[#A4002B]/30 border border-[#D5B1A0]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-[#450014]">
          <Link
            to="/"
            className="text-xs text-[#D5B1A0]/70 hover:text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to UniGigs
          </Link>
        </div>
      </div>
    </div>
  );
}
