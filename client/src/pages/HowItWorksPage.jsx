import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Lock,
  ArrowRight,
  Sparkles,
  Zap,
  Award
} from 'lucide-react';

export default function HowItWorksPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-20">
      
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="px-3.5 py-1 rounded-full bg-[#E9D3C9]/60 dark:bg-[#450014] text-[#A4002B] dark:text-[#D5B1A0] text-xs font-bold border border-[#E8DAD5] dark:border-[#450014]">
          Platform Architecture & Workflow
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#292126] dark:text-white">
          How UniGigs Works
        </h1>
        <p className="text-base text-[#756A6D] dark:text-[#D5B1A0] leading-relaxed">
          UniGigs bridges university campus talent with businesses needing affordable, high-quality digital and creative services.
        </p>
      </div>

      {/* Two Tracks: Student vs Client */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        
        {/* Student Path */}
        <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-8 space-y-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] text-white flex items-center justify-center shadow-md shadow-[#A4002B]/20">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#292126] dark:text-white">
                  For College Students & Freelancers
                </h2>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">Monetize your skills and build your resume</p>
              </div>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-[#292126] dark:text-[#FAF5F2]">
              <div className="p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <strong className="text-[#A4002B] dark:text-[#D5B1A0] text-sm block font-bold">1. Register & Verify College</strong>
                <p className="text-[#756A6D] dark:text-[#D5B1A0]">Sign up with your university email or upload your student ID to earn a verified student badge.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <strong className="text-[#A4002B] dark:text-[#D5B1A0] text-sm block font-bold">2. Showcase Portfolio & GitHub</strong>
                <p className="text-[#756A6D] dark:text-[#D5B1A0]">Add class projects, Figma prototypes, and technical skills to your public profile.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <strong className="text-[#A4002B] dark:text-[#D5B1A0] text-sm block font-bold">3. Apply with AI Proposal Assistant</strong>
                <p className="text-[#756A6D] dark:text-[#D5B1A0]">Discover open gigs matching your skills. Use our AI assistant to write tailored, professional proposals in seconds.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <strong className="text-[#A4002B] dark:text-[#D5B1A0] text-sm block font-bold">4. Work & Receive Escrow Payouts</strong>
                <p className="text-[#756A6D] dark:text-[#D5B1A0]">Communicate via real-time chat, submit deliverables, and get paid directly into your earnings balance upon approval.</p>
              </div>
            </div>
          </div>

          <Link
            to="/register?role=freelancer"
            className="w-full py-3.5 rounded-xl bg-[#A4002B] hover:bg-[#450014] text-white font-bold text-xs transition-all block text-center shadow-md shadow-[#A4002B]/20"
          >
            Start Freelancing Today
          </Link>
        </div>

        {/* Client Path */}
        <div className="bg-white dark:bg-[#30121B] rounded-3xl border border-[#E8DAD5] dark:border-[#450014] p-8 space-y-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#64001D] to-[#450014] text-white flex items-center justify-center shadow-md">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#292126] dark:text-white">
                  For Clients & Businesses
                </h2>
                <p className="text-xs text-[#756A6D] dark:text-[#D5B1A0]">Hire motivated student talent cost-effectively</p>
              </div>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-[#292126] dark:text-[#FAF5F2]">
              <div className="p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <strong className="text-[#A4002B] dark:text-[#D5B1A0] text-sm block font-bold">1. Post Your Project Requirement</strong>
                <p className="text-[#756A6D] dark:text-[#D5B1A0]">Specify budget, required skills, and deadlines. Use our AI Project Description Generator to draft specs in one click.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <strong className="text-[#A4002B] dark:text-[#D5B1A0] text-sm block font-bold">2. Review Verified Applicants</strong>
                <p className="text-[#756A6D] dark:text-[#D5B1A0]">Inspect real student portfolios, verified academic credentials, and previous client ratings.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <strong className="text-[#A4002B] dark:text-[#D5B1A0] text-sm block font-bold">3. Fund Contract Escrow Safely</strong>
                <p className="text-[#756A6D] dark:text-[#D5B1A0]">Hire the best candidate. Payment is held in secure contract escrow via Razorpay Test Integration.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF5F2] dark:bg-[#1D0B11] border border-[#E8DAD5] dark:border-[#450014] space-y-1">
                <strong className="text-[#A4002B] dark:text-[#D5B1A0] text-sm block font-bold">4. Approve Work & Release Payment</strong>
                <p className="text-[#756A6D] dark:text-[#D5B1A0]">Review submitted code or design files, request revisions if needed, and release funds when 100% satisfied.</p>
              </div>
            </div>
          </div>

          <Link
            to="/register?role=client"
            className="w-full py-3.5 rounded-xl bg-[#D5B1A0] hover:bg-[#E9D3C9] text-[#450014] font-bold text-xs transition-all block text-center shadow-md"
          >
            Post a Project Now
          </Link>
        </div>

      </div>

      {/* Escrow & Security Pillar */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#450014] via-[#64001D] to-[#A4002B] text-white border border-[#D5B1A0]/20 space-y-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center border border-[#D5B1A0]/30 shadow-sm">
            <ShieldCheck className="w-6 h-6 text-[#D5B1A0]" />
          </div>
          <h2 className="text-2xl font-bold">Escrow-Style Payment Lifecycle</h2>
        </div>
        <p className="text-sm text-[#FAF5F2] leading-relaxed max-w-3xl font-normal">
          UniGigs provides an escrow-style payment lifecycle in our platform logic. When a client accepts a freelancer's proposal, funds are allocated and locked. The freelancer works with complete confidence knowing the budget is committed, while the client retains peace of mind because funds are only transferred upon milestone approval.
        </p>
      </div>

    </div>
  );
}
