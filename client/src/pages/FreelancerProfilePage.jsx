import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  Star,
  MapPin,
  Calendar,
  Globe,
  Github,
  Linkedin,
  FileText,
  CheckCircle2,
  DollarSign,
  Briefcase,
  MessageSquare,
  ExternalLink,
  ArrowLeft,
  Loader2,
  FolderKanban
} from 'lucide-react';

export default function FreelancerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isClient } = useAuth();

  const [freelancer, setFreelancer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/freelancers/${id}`)
      .then((res) => {
        if (res.data.success) {
          setFreelancer(res.data.freelancer);
        }
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Freelancer profile not found.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleStartConversation = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.post('/conversations', {
        recipient_id: freelancer.user.id
      });
      if (res.data.success) {
        if (isClient) {
          navigate('/client/messages');
        } else {
          navigate('/freelancer/messages');
        }
      }
    } catch (err) {
      console.error('Failed to start chat:', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <Loader2 className="w-10 h-10 animate-spin text-[#A4002B] mx-auto" />
        <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] mt-3 font-medium">Loading profile...</p>
      </div>
    );
  }

  if (error || !freelancer) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#292126] dark:text-white">Profile Not Found</h2>
        <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">{error || 'This user profile may no longer exist.'}</p>
        <Link to="/freelancers" className="px-5 py-2.5 rounded-xl bg-[#A4002B] text-white text-xs font-bold inline-block hover:bg-[#450014]">
          Return to Freelancers
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      
      {/* Back button */}
      <Link
        to="/freelancers"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Freelancers
      </Link>

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative">
              <img
                src={freelancer.user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                alt={freelancer.user?.full_name}
                className="w-24 h-24 rounded-3xl object-cover ring-4 ring-[#A4002B]/20"
              />
              <span className="absolute -bottom-1 -right-1 p-1 bg-[#258451] rounded-full text-white ring-2 ring-white dark:ring-[#30121B]">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-[#292126] dark:text-white">
                  {freelancer.user?.full_name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#258451]/10 text-[#258451] border border-[#258451]/20 text-xs font-bold">
                  Verified Student
                </span>
              </div>

              <p className="text-sm font-semibold text-[#A4002B] dark:text-[#D5B1A0]">
                {freelancer.headline}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#756A6D] dark:text-[#D5B1A0] pt-1">
                <span className="flex items-center gap-1 font-medium">
                  <GraduationCap className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
                  {freelancer.college}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  Class of {freelancer.graduation_year || 2026}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-bold text-[#D69A32]">
                  <Star className="w-3.5 h-3.5 fill-[#D69A32]" />
                  {freelancer.average_rating || 5.0} ({freelancer.total_reviews_count || 0} reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Rate & Actions */}
          <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-4 pt-4 md:pt-0 border-t md:border-0 border-[#E8DAD5] dark:border-[#450014]">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#756A6D] dark:text-[#D5B1A0] font-bold block md:text-right">
                Hourly Rate
              </span>
              <span className="text-2xl font-black text-[#A4002B] dark:text-white">
                ${freelancer.hourly_rate}
                <span className="text-xs font-normal text-[#756A6D] dark:text-[#D5B1A0]">/hr</span>
              </span>
            </div>

            <button
              onClick={handleStartConversation}
              className="px-6 py-2.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white text-xs font-bold shadow-md shadow-[#A4002B]/20 transition-all hover:scale-105 flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              Contact & Hire
            </button>
          </div>

        </div>
      </div>

      {/* Grid: Left Bio & Skills, Right Portfolio & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: About & Education */}
        <div className="space-y-6">
          
          {/* About Me */}
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 space-y-4 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#292126] dark:text-white">
              About Me
            </h2>
            <p className="text-xs sm:text-sm text-[#292126] dark:text-[#FAF5F2] leading-relaxed whitespace-pre-line">
              {freelancer.about_me || 'Passionate student developer dedicated to building impactful digital solutions.'}
            </p>
          </div>

          {/* Verified Skills */}
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 space-y-4 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#292126] dark:text-white">
              Skills & Expertise
            </h2>
            <div className="flex flex-wrap gap-2">
              {freelancer.skills?.map((sk) => (
                <span
                  key={sk.id}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-semibold border border-[#E8DAD5] dark:border-[#450014]"
                >
                  {sk.name}
                </span>
              ))}
            </div>
          </div>

          {/* Education Details */}
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 space-y-4 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#292126] dark:text-white">
              Academic Background
            </h2>
            <div className="space-y-2 text-xs">
              <p className="font-bold text-[#292126] dark:text-white">
                {freelancer.degree || 'B.Tech Computer Science & Engineering'}
              </p>
              <p className="text-[#756A6D] dark:text-[#D5B1A0]">
                {freelancer.college}
              </p>
              <p className="text-[#756A6D] dark:text-[#D5B1A0]">
                Expected Graduation: {freelancer.graduation_year || 2026}
              </p>
              {freelancer.languages && (
                <p className="pt-2 text-[#292126] dark:text-[#FAF5F2]">
                  <strong className="text-[#A4002B] dark:text-[#D5B1A0]">Languages:</strong> {freelancer.languages}
                </p>
              )}
            </div>
          </div>

          {/* Social Links & Resume */}
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 space-y-3 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#292126] dark:text-white mb-2">
              Links & Verified Profiles
            </h2>
            {freelancer.github_url && (
              <a
                href={freelancer.github_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-xs text-[#292126] dark:text-[#FAF5F2] hover:text-[#A4002B] dark:hover:text-[#D5B1A0]"
              >
                <Github className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
                <span>GitHub Profile</span>
                <ExternalLink className="w-3 h-3 ml-auto text-[#756A6D] dark:text-[#D5B1A0]" />
              </a>
            )}
            {freelancer.linkedin_url && (
              <a
                href={freelancer.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-xs text-[#292126] dark:text-[#FAF5F2] hover:text-[#A4002B] dark:hover:text-[#D5B1A0]"
              >
                <Linkedin className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
                <span>LinkedIn Profile</span>
                <ExternalLink className="w-3 h-3 ml-auto text-[#756A6D] dark:text-[#D5B1A0]" />
              </a>
            )}
            {freelancer.website_url && (
              <a
                href={freelancer.website_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-xs text-[#292126] dark:text-[#FAF5F2] hover:text-[#A4002B] dark:hover:text-[#D5B1A0]"
              >
                <Globe className="w-4 h-4 text-[#A4002B] dark:text-[#D5B1A0]" />
                <span>Personal Website</span>
                <ExternalLink className="w-3 h-3 ml-auto text-[#756A6D] dark:text-[#D5B1A0]" />
              </a>
            )}
            {freelancer.resume_url && (
              <a
                href={freelancer.resume_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-xs text-[#A4002B] dark:text-[#D5B1A0] font-semibold hover:underline pt-1"
              >
                <FileText className="w-4 h-4" />
                <span>Download Verified Resume</span>
              </a>
            )}
          </div>

        </div>

        {/* Right 2 Columns: Portfolio & Reviews */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Portfolio Projects Showcase */}
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#292126] dark:text-white flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-[#A4002B] dark:text-[#D5B1A0]" />
                Featured Portfolio Projects ({freelancer.portfolio?.length || 0})
              </h2>
            </div>

            {freelancer.portfolio && freelancer.portfolio.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {freelancer.portfolio.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-2xl border border-[#E8DAD5] dark:border-[#450014] overflow-hidden flex flex-col hover:shadow-md transition-all"
                  >
                    {proj.image_url && (
                      <img
                        src={proj.image_url}
                        alt={proj.title}
                        className="h-40 w-full object-cover"
                      />
                    )}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h3 className="font-bold text-[#292126] dark:text-white text-sm">
                          {proj.title}
                        </h3>
                        <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] mt-1 line-clamp-3">
                          {proj.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#E8DAD5] dark:border-[#450014] flex items-center justify-between text-xs">
                        <span className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0] truncate max-w-[150px]">
                          {proj.technologies}
                        </span>
                        {proj.project_url && (
                          <a
                            href={proj.project_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#A4002B] dark:text-[#D5B1A0] font-semibold hover:underline"
                          >
                            Demo <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] text-center py-6">
                No portfolio items published yet.
              </p>
            )}
          </div>

          {/* Client Reviews */}
          <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-6 sm:p-8 space-y-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#292126] dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-[#D69A32] fill-[#D69A32]" />
              Client Reviews & Feedback ({freelancer.reviews?.length || 0})
            </h2>

            {freelancer.reviews && freelancer.reviews.length > 0 ? (
              <div className="divide-y divide-[#E8DAD5] dark:divide-[#450014] space-y-4">
                {freelancer.reviews.map((rev) => (
                  <div key={rev.id} className="pt-4 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <img
                          src={rev.reviewer_avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=Client'}
                          alt={rev.reviewer_name}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span className="font-semibold text-[#292126] dark:text-white">
                          {rev.reviewer_name}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 text-[#D69A32]">
                        {[...Array(rev.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#D69A32]" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed italic">
                      "{rev.comment}"
                    </p>
                    <span className="text-[10px] text-[#756A6D] dark:text-[#D5B1A0] block">
                      Verified Completed Contract • {new Date(rev.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0] text-center py-6">
                No client reviews yet. Hire this talent to leave the first review!
              </p>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
