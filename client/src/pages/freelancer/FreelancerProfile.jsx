import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  GraduationCap,
  Sparkles,
  FileText,
  Upload,
  CheckCircle2,
  Save,
  Globe,
  Github,
  Linkedin,
  Loader2
} from 'lucide-react';

export default function FreelancerProfile() {
  const { user, refreshUser } = useAuth();

  const [headline, setHeadline] = useState('');
  const [aboutMe, setAboutMe] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [graduationYear, setGraduationYear] = useState(2026);
  const [hourlyRate, setHourlyRate] = useState(20);
  const [experienceLevel, setExperienceLevel] = useState('beginner');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [languages, setLanguages] = useState('');
  const [skills, setSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    // Load skills
    api.get('/skills').then(res => setAllSkills(res.data.skills || [])).catch(() => {});

    // Load profile
    api.get('/auth/me').then(res => {
      if (res.data.success && res.data.user.profile) {
        const p = res.data.user.profile;
        setHeadline(p.headline || '');
        setAboutMe(p.about_me || '');
        setCollege(p.college || '');
        setDegree(p.degree || '');
        setGraduationYear(p.graduation_year || 2026);
        setHourlyRate(p.hourly_rate || 20);
        setExperienceLevel(p.experience_level || 'beginner');
        setGithubUrl(p.github_url || '');
        setLinkedinUrl(p.linkedin_url || '');
        setWebsiteUrl(p.website_url || '');
        setLanguages(p.languages || '');
      }
    }).catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await api.put('/freelancers/profile', {
        headline,
        about_me: aboutMe,
        college,
        degree,
        graduation_year: graduationYear,
        hourly_rate: hourlyRate,
        experience_level: experienceLevel,
        github_url: githubUrl,
        linkedin_url: linkedinUrl,
        website_url: websiteUrl,
        languages
      });

      if (res.data.success) {
        setSaveSuccess(true);
        refreshUser();
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setAvatarUploading(true);
    try {
      const res = await api.post('/freelancers/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        refreshUser();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('resume', file);

    setResumeUploading(true);
    try {
      const res = await api.post('/freelancers/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        refreshUser();
        alert('Resume uploaded successfully!');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResumeUploading(false);
    }
  };

  const handleGetAiResumeImprovement = async () => {
    setLoadingAi(true);
    try {
      const res = await api.get('/ai/improve-resume');
      if (res.data.success) {
        setAiSuggestions(res.data.improvements);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          My Professional Profile
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Keep your student credentials and technical highlights up to date to stand out to clients
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          Profile updated successfully!
        </div>
      )}

      {/* Avatar & Photo Upload */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative">
          <img
            src={user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
            alt={user?.full_name}
            className="w-20 h-20 rounded-3xl object-cover ring-4 ring-primary-500/20"
          />
          {avatarUploading && (
            <div className="absolute inset-0 bg-slate-900/50 rounded-3xl flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-white" />
            </div>
          )}
        </div>

        <div className="space-y-2 text-center sm:text-left">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Profile Photo</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">PNG, JPG, or WEBP up to 5MB.</p>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-primary-500" />
            Change Photo
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
        </div>

        {/* Upload Resume Section */}
        <div className="sm:ml-auto space-y-2 text-center sm:text-right border-t sm:border-0 pt-4 sm:pt-0 border-slate-100 dark:border-slate-700 w-full sm:w-auto">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Verified Resume (PDF)</h2>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 hover:bg-primary-100 text-xs font-semibold cursor-pointer">
            <FileText className="w-3.5 h-3.5" />
            {resumeUploading ? 'Uploading...' : 'Upload Latest Resume'}
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* AI Resume Assistant Box */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-primary-900/40 to-secondary-900/30 border border-primary-500/20 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              AI Resume & Headline Optimizer
            </h3>
          </div>
          <button
            type="button"
            onClick={handleGetAiResumeImprovement}
            disabled={loadingAi}
            className="px-3.5 py-1.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold flex items-center gap-1 shadow-sm"
          >
            {loadingAi ? 'Analyzing...' : 'Get AI Suggestions'}
          </button>
        </div>

        {aiSuggestions && (
          <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-primary-500/20 text-xs space-y-3">
            <div>
              <span className="font-bold text-primary-600 dark:text-primary-400 block mb-1">
                Suggested Professional Headline:
              </span>
              <p className="text-slate-700 dark:text-slate-300 font-mono bg-slate-100 dark:bg-slate-800 p-2 rounded-lg flex items-center justify-between">
                <span>{aiSuggestions.suggestedHeadline}</span>
                <button
                  type="button"
                  onClick={() => setHeadline(aiSuggestions.suggestedHeadline)}
                  className="text-primary-600 hover:underline font-sans font-bold ml-2"
                >
                  Apply
                </button>
              </p>
            </div>
            <div>
              <span className="font-bold text-primary-600 dark:text-primary-400 block mb-1">
                Optimized Summary:
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {aiSuggestions.optimizedAboutMe}
              </p>
              <button
                type="button"
                onClick={() => setAboutMe(aiSuggestions.optimizedAboutMe)}
                className="text-primary-600 hover:underline font-bold mt-1 block"
              >
                Apply to About Me
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Form */}
      <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        
        {/* Headline */}
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
            Professional Headline
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Full-Stack React & Node Developer | Senior CS @ IIT Bombay"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>

        {/* About Me */}
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
            About Me / Professional Summary
          </label>
          <textarea
            rows={4}
            placeholder="Introduce your background, technical interests, and commitment to delivering quality work..."
            value={aboutMe}
            onChange={(e) => setAboutMe(e.target.value)}
            className="w-full p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>

        {/* Academic Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              College / University
            </label>
            <input
              type="text"
              placeholder="e.g. IIT Bombay / Stanford University"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Degree & Major
            </label>
            <input
              type="text"
              placeholder="e.g. B.Tech Computer Science"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Graduation Year
            </label>
            <input
              type="number"
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Rate & Experience */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Hourly Rate ($ USD / hr)
            </label>
            <input
              type="number"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            >
              <option value="beginner">Beginner (1st / 2nd Year Student)</option>
              <option value="intermediate">Intermediate (Senior / Pre-grad)</option>
              <option value="expert">Expert (Experienced Freelancer)</option>
            </select>
          </div>
        </div>

        {/* Links */}
        <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-700">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
            Online Presence & Portfolios
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="url"
              placeholder="GitHub URL"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
            <input
              type="url"
              placeholder="LinkedIn URL"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
            <input
              type="url"
              placeholder="Personal Website URL"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-500/20 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </div>

      </form>

    </div>
  );
}
