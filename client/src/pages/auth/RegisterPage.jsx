import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Lock, Mail, User, Phone, GraduationCap, Building2, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(searchParams.get('role') || 'freelancer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const user = await register({
        full_name: fullName,
        email,
        phone,
        password,
        confirm_password: confirmPassword,
        role
      });

      if (user.role === 'client') navigate('/client/dashboard');
      else navigate('/freelancer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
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
            Create your account
          </h2>
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Join the student-first freelance economy in minutes
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014]">
          <button
            type="button"
            onClick={() => setRole('freelancer')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              role === 'freelancer'
                ? 'bg-[#A4002B] text-white shadow-sm'
                : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B]'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Student Freelancer
          </button>
          <button
            type="button"
            onClick={() => setRole('client')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              role === 'client'
                ? 'bg-[#A4002B] text-white shadow-sm'
                : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B]'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Client / Business
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs">
            {error}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                type="text"
                required
                placeholder={role === 'client' ? 'John Davis / Tech Ventures' : 'Alex Morgan'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B]"
              />
            </div>
          </div>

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
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
              Phone Number (Optional)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                type="tel"
                placeholder="+1 555-0199"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Min 6 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                Confirm
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Repeat pass"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B] focus:border-[#A4002B]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md shadow-[#A4002B]/20 transition-all mt-2"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        {/* Redirect */}
        <p className="text-center text-xs text-[#756A6D] dark:text-[#D5B1A0]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#A4002B] hover:underline">
            Log in
          </Link>
        </p>

      </div>
    </div>
  );
}
