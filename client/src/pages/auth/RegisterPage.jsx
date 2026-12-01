import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  Lock,
  Mail,
  User,
  Phone,
  GraduationCap,
  Building2,
  Eye,
  EyeOff,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

export default function RegisterPage() {
  const { register, isAuthenticated, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(
    searchParams.get('role') === 'client' ? 'client' : 'freelancer'
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Freelancer optional fields
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [skillsInput, setSkillsInput] = useState('');

  // Client optional fields
  const [companyName, setCompanyName] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!authLoading && isAuthenticated && user) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'client') return <Navigate to="/client/dashboard" replace />;
    return <Navigate to="/freelancer/dashboard" replace />;
  }

  // Password strength calculation
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  const strengthScore = [hasMinLength, hasUppercase, hasLowercase, hasNumber].filter(Boolean).length;

  const getStrengthMeta = () => {
    if (!password) return { text: '', color: 'bg-transparent', width: '0%' };
    if (strengthScore <= 2) return { text: 'Weak', color: 'bg-[#C62828]', width: '33%' };
    if (strengthScore === 3) return { text: 'Good', color: 'bg-[#D69A32]', width: '66%' };
    return { text: 'Strong', color: 'bg-[#258451]', width: '100%' };
  };

  const strengthMeta = getStrengthMeta();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!termsAccepted) {
      setError('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    if (strengthScore < 4) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const skillsArray = skillsInput
        ? skillsInput.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      const res = await register({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirm_password: confirmPassword,
        role,
        terms_accepted: termsAccepted,
        college: role === 'freelancer' ? college.trim() : undefined,
        degree: role === 'freelancer' ? degree.trim() : undefined,
        skills: role === 'freelancer' ? skillsArray : undefined,
        company_name: role === 'client' ? companyName.trim() : undefined
      });

      navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`, {
        state: {
          email: email.trim(),
          emailSent: res.emailSent,
          emailDeliveryMode: res.emailDeliveryMode,
          requiredEnvVars: res.requiredEnvVars,
          message: res.message
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please check your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF5F2] dark:bg-[#1D0B11]">
      <div className="max-w-lg w-full space-y-6 bg-white dark:bg-[#30121B] p-8 rounded-3xl border border-[#E8DAD5] dark:border-[#450014] shadow-xl">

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
            Create Your Account
          </h2>
          <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">
            Join university students and growing businesses on UniGigs
          </p>
        </div>

        {/* Public Role Selector Tabs (Freelancer vs Client only) */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014]">
          <button
            type="button"
            onClick={() => setRole('freelancer')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              role === 'freelancer'
                ? 'bg-[#A4002B] text-white shadow-sm'
                : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B]'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            Freelancer / Student
          </button>
          <button
            type="button"
            onClick={() => setRole('client')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
          <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="reg-fullname" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
              Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                id="reg-fullname"
                type="text"
                required
                disabled={loading}
                placeholder={role === 'client' ? 'John Davis' : 'Rahul Sharma'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                id="reg-email"
                type="email"
                required
                disabled={loading}
                placeholder={role === 'client' ? 'john@techcorp.com' : 'rahul@campus.edu'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
              Phone Number <span className="text-[11px] font-normal text-[#756A6D]">(Optional)</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
              <input
                id="reg-phone"
                type="tel"
                disabled={loading}
                placeholder="+1 (555) 019-2834"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
              />
            </div>
          </div>

          {/* Role-Specific Optional Fields */}
          {role === 'freelancer' ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-college" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                    Education / University <span className="text-[11px] font-normal text-[#756A6D]">(Optional)</span>
                  </label>
                  <input
                    id="reg-college"
                    type="text"
                    disabled={loading}
                    placeholder="e.g. Stanford University"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-degree" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                    Degree / Major <span className="text-[11px] font-normal text-[#756A6D]">(Optional)</span>
                  </label>
                  <input
                    id="reg-degree"
                    type="text"
                    disabled={loading}
                    placeholder="e.g. B.S. Computer Science"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-skills" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                  Skills <span className="text-[11px] font-normal text-[#756A6D]">(Optional, comma-separated)</span>
                </label>
                <input
                  id="reg-skills"
                  type="text"
                  disabled={loading}
                  placeholder="e.g. React.js, Python, UI/UX Design"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="reg-company" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                Business / Company Name <span className="text-[11px] font-normal text-[#756A6D]">(Optional)</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                <input
                  id="reg-company"
                  type="text"
                  disabled={loading}
                  placeholder="e.g. TechCorp Solutions"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                />
              </div>
            </div>
          )}

          {/* Password Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-password" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={loading}
                  placeholder="Min 8 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2.5 text-[#756A6D]"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm" className="text-xs font-bold text-[#292126] dark:text-[#FAF5F2] block mb-1">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#756A6D] absolute left-3 top-3" />
                <input
                  id="reg-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  disabled={loading}
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-white dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-xs text-[#292126] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A4002B]"
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2.5 top-2.5 text-[#756A6D]"
                >
                  {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Password Strength Indicator */}
          {password && (
            <div className="p-2.5 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#756A6D]">Password strength:</span>
                <span className="font-bold text-[#292126] dark:text-white">{strengthMeta.text}</span>
              </div>
              <div className="h-1.5 w-full bg-[#E8DAD5] dark:bg-[#450014] rounded-full overflow-hidden">
                <div
                  className={`h-full ${strengthMeta.color} transition-all duration-300`}
                  style={{ width: strengthMeta.width }}
                />
              </div>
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

          {/* Terms & Conditions Acceptance */}
          <div className="pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                required
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-[#A4002B] focus:ring-[#A4002B] border-[#E8DAD5] cursor-pointer"
              />
              <span className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-snug">
                I accept the{' '}
                <Link to="/how-it-works" className="text-[#A4002B] hover:underline font-medium">
                  Terms & Conditions
                </Link>{' '}
                and Privacy Policy.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs shadow-md shadow-[#A4002B]/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer mt-3"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-[#756A6D] dark:text-[#D5B1A0]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#A4002B] hover:underline">
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}
