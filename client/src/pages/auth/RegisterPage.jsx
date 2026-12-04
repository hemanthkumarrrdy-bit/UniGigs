import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Lock,
  Mail,
  User,
  Phone,
  GraduationCap,
  Building2,
  Eye,
  EyeOff,
  AlertCircle,
  RefreshCw,
  ChevronDown
} from 'lucide-react';

export default function RegisterPage() {
  const { register, loginWithOAuth, isAuthenticated, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(
    searchParams.get('role') === 'client' ? 'client' : 'freelancer'
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Optional profile details (collapsed cleanly by default)
  const [showOptional, setShowOptional] = useState(false);
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [companyName, setCompanyName] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthProvider, setOauthProvider] = useState('');
  const [error, setError] = useState('');

  if (!authLoading && isAuthenticated && user) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'client') return <Navigate to="/client/dashboard" replace />;
    return <Navigate to="/freelancer/dashboard" replace />;
  }

  const handleOAuth = async (provider) => {
    if (loading || oauthProvider) return;
    setError('');
    setOauthProvider(provider);
    try {
      await loginWithOAuth(provider, role);
    } catch (err) {
      setError(err.message || `Could not sign up with ${provider}.`);
      setOauthProvider('');
    }
  };

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const strengthScore = [hasMinLength, hasUppercase, hasLowercase, hasNumber].filter(Boolean).length;

  const getStrengthMeta = () => {
    if (!password) return { text: '', color: 'bg-transparent', width: '0%' };
    if (strengthScore <= 2) return { text: 'Weak', color: 'bg-[#C62828]', width: '33%', textColor: 'text-[#C62828]' };
    if (strengthScore === 3) return { text: 'Fair', color: 'bg-[#D69A32]', width: '66%', textColor: 'text-[#D69A32]' };
    return { text: 'Strong', color: 'bg-[#258451]', width: '100%', textColor: 'text-[#258451]' };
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

    if (strengthScore < 4) {
      setError('Password must be 8+ characters and include uppercase, lowercase, and a number.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!termsAccepted) {
      setError('Please accept the Terms & Conditions to continue.');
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
        skills: role === 'freelancer' ? skillsArray : undefined,
        company_name: role === 'client' ? companyName.trim() : undefined
      });

      if (res.requireEmailVerification === false) {
        const targetRole = res.user?.role || role;
        navigate(targetRole === 'client' ? '/client/dashboard' : '/freelancer/dashboard', {
          replace: true
        });
        return;
      }

      navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`, {
        state: {
          email: email.trim(),
          verifyEmailMethod: res.verifyEmailMethod || 'code',
          message: res.message
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please verify your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#30121B] p-7 sm:p-9 rounded-2xl border border-[#E8DAD5] dark:border-[#450014] shadow-lg shadow-[#450014]/5 space-y-5">

      {/* Heading */}
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#292126] dark:text-white">
          Create an account
        </h1>
        <p className="text-sm text-[#756A6D] dark:text-[#D5B1A0]">
          Choose your role and get started in seconds.
        </p>
      </div>

      {/* Role Selector */}
      <div className="grid grid-cols-2 p-1 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014]">
        <button
          type="button"
          onClick={() => setRole('freelancer')}
          className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            role === 'freelancer'
              ? 'bg-[#A4002B] text-white shadow-sm'
              : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B]'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Freelancer
        </button>
        <button
          type="button"
          onClick={() => setRole('client')}
          className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            role === 'client'
              ? 'bg-[#A4002B] text-white shadow-sm'
              : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B]'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Client
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-xl bg-[#C62828]/10 border border-[#C62828]/20 text-[#C62828] dark:text-rose-400 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <label htmlFor="reg-fullname" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
            Full name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
            <input
              id="reg-fullname"
              type="text"
              required
              disabled={loading}
              placeholder={role === 'client' ? 'John Davis' : 'Rahul Sharma'}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white placeholder-[#756A6D]/70 focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="reg-email" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
            Email address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3.5 top-3" />
            <input
              id="reg-email"
              type="email"
              required
              disabled={loading}
              placeholder={role === 'client' ? 'name@company.com' : 'name@university.edu'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white placeholder-[#756A6D]/70 focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
            />
          </div>
        </div>

        {/* Password & Confirm */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="reg-password" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3 top-3" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                disabled={loading}
                placeholder="Min 8 chars"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white placeholder-[#756A6D]/70 dark:placeholder-[#D5B1A0]/60 focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-3 text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#292126] dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="reg-confirm" className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] block">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3 top-3" />
              <input
                id="reg-confirm"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                disabled={loading}
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 bg-[#FAF5F2]/50 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] rounded-xl text-sm text-[#292126] dark:text-white placeholder-[#756A6D]/70 dark:placeholder-[#D5B1A0]/60 focus:outline-none focus:ring-2 focus:ring-[#A4002B]/25 focus:border-[#A4002B]"
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2.5 top-3 text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#292126] dark:hover:text-white"
              >
                {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Sleek Compact Password Strength Indicator */}
        {password && (
          <div className="space-y-1 pt-0.5">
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

        {/* Collapsible Optional Profile Fields */}
        <div className="pt-0.5">
          <button
            type="button"
            onClick={() => setShowOptional(!showOptional)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] transition-colors"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showOptional ? 'rotate-180' : ''}`} />
            {showOptional ? 'Hide optional details' : `Add optional ${role === 'freelancer' ? 'education & skills' : 'company & phone'}`}
          </button>

          {showOptional && (
            <div className="mt-3 space-y-3 p-3.5 rounded-xl bg-[#FAF5F2]/70 dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014]">
              <div className="relative">
                <Phone className="w-4 h-4 text-[#756A6D] dark:text-[#D5B1A0] absolute left-3 top-2.5" />
                <input
                  type="tel"
                  disabled={loading}
                  placeholder="Phone number (optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] rounded-lg text-xs text-[#292126] dark:text-white focus:outline-none focus:border-[#A4002B]"
                />
              </div>

              {role === 'freelancer' ? (
                <>
                  <input
                    type="text"
                    disabled={loading}
                    placeholder="University / College (e.g. Stanford University)"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] rounded-lg text-xs text-[#292126] dark:text-white focus:outline-none focus:border-[#A4002B]"
                  />
                  <input
                    type="text"
                    disabled={loading}
                    placeholder="Skills (comma-separated, e.g. React.js, Python)"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] rounded-lg text-xs text-[#292126] dark:text-white focus:outline-none focus:border-[#A4002B]"
                  />
                </>
              ) : (
                <input
                  type="text"
                  disabled={loading}
                  placeholder="Business or company name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#30121B] border border-[#E8DAD5] dark:border-[#450014] rounded-lg text-xs text-[#292126] dark:text-white focus:outline-none focus:border-[#A4002B]"
                />
              )}
            </div>
          )}
        </div>

        {/* Terms */}
        <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            required
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded text-[#A4002B] focus:ring-[#A4002B] border-[#E8DAD5] cursor-pointer"
          />
          <span className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-snug">
            I agree to the{' '}
            <Link to="/how-it-works" className="text-[#A4002B] dark:text-white hover:underline font-medium">
              Terms of Service
            </Link>{' '}
            and Privacy Policy.
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-semibold text-sm shadow-sm shadow-[#A4002B]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      {/* OAuth Sign Up */}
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
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#A4002B] dark:text-white hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
