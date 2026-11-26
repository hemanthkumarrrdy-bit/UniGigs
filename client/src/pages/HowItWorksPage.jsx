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
        <span className="px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 text-xs font-semibold">
          Platform Architecture & Workflow
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          How UniGigs Works
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          UniGigs bridges university campus talent with businesses needing affordable, high-quality digital and creative services.
        </p>
      </div>

      {/* Two Tracks: Student vs Client */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* Student Path */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary-50 dark:bg-primary-950/50 text-primary-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                For College Students & Freelancers
              </h2>
              <p className="text-xs text-slate-500">Monetize your skills and build your resume</p>
            </div>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
              <strong className="text-slate-900 dark:text-white text-sm block">1. Register & Verify College</strong>
              <p>Sign up with your university email or upload your student ID to earn a verified student badge.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
              <strong className="text-slate-900 dark:text-white text-sm block">2. Showcase Portfolio & GitHub</strong>
              <p>Add class projects, Figma prototypes, and technical skills to your public profile.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
              <strong className="text-slate-900 dark:text-white text-sm block">3. Apply with AI Proposal Assistant</strong>
              <p>Discover open gigs matching your skills. Use our AI assistant to write tailored, professional proposals in seconds.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
              <strong className="text-slate-900 dark:text-white text-sm block">4. Work & Receive Escrow Payouts</strong>
              <p>Communicate via real-time chat, submit deliverables, and get paid directly into your earnings balance upon approval.</p>
            </div>
          </div>

          <Link
            to="/register?role=freelancer"
            className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs transition-colors block text-center shadow-md shadow-primary-500/20"
          >
            Start Freelancing
          </Link>
        </div>

        {/* Client Path */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-accent-50 dark:bg-accent-950/50 text-accent-600 flex items-center justify-center">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                For Clients & Businesses
              </h2>
              <p className="text-xs text-slate-500">Hire motivated student talent cost-effectively</p>
            </div>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
              <strong className="text-slate-900 dark:text-white text-sm block">1. Post Your Project Requirement</strong>
              <p>Specify budget, required skills, and deadlines. Use our AI Project Description Generator to draft specs in one click.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
              <strong className="text-slate-900 dark:text-white text-sm block">2. Review Verified Applicants</strong>
              <p>Inspect real student portfolios, verified academic credentials, and previous client ratings.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
              <strong className="text-slate-900 dark:text-white text-sm block">3. Fund Contract Escrow Safely</strong>
              <p>Hire the best candidate. Payment is held in secure contract escrow via Razorpay Test Integration.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
              <strong className="text-slate-900 dark:text-white text-sm block">4. Approve Work & Release Payment</strong>
              <p>Review submitted code or design files, request revisions if needed, and release funds when 100% satisfied.</p>
            </div>
          </div>

          <Link
            to="/register?role=client"
            className="w-full py-3 rounded-xl bg-accent-500 hover:bg-accent-600 text-white font-semibold text-xs transition-colors block text-center shadow-md shadow-accent-500/20"
          >
            Post a Project Now
          </Link>
        </div>

      </div>

      {/* Escrow & Security Pillar */}
      <div className="p-8 sm:p-12 rounded-3xl bg-slate-900 text-white border border-slate-800 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold">Escrow-Style Payment Lifecycle</h2>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
          UniGigs provides an escrow-style payment lifecycle in our platform logic. When a client accepts a freelancer's proposal, funds are allocated and locked. The freelancer works with complete confidence knowing the budget is committed, while the client retains peace of mind because funds are only transferred upon milestone approval.
        </p>
      </div>

    </div>
  );
}
