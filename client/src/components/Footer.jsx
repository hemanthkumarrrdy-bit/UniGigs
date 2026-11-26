import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Heart, Github, Twitter, Linkedin, Mail, Shield, CheckCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#450014] text-white border-t border-[#64001D] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] flex items-center justify-center shadow-lg shadow-black/30">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                UniGigs
              </span>
            </Link>
            <p className="text-[#D5B1A0] text-sm leading-relaxed max-w-sm">
              Your Skills. Your Opportunities. Your Earnings. Empowering college students and emerging professionals to monetize their skills, build verified portfolios, and partner with forward-thinking businesses.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-[#64001D] hover:bg-[#A4002B] text-[#D5B1A0] hover:text-white flex items-center justify-center transition-colors">
                <Github className="w-4 h-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-[#64001D] hover:bg-[#A4002B] text-[#D5B1A0] hover:text-white flex items-center justify-center transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-[#64001D] hover:bg-[#A4002B] text-[#D5B1A0] hover:text-white flex items-center justify-center transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="mailto:support@unigigs.com" className="w-9 h-9 rounded-lg bg-[#64001D] hover:bg-[#A4002B] text-[#D5B1A0] hover:text-white flex items-center justify-center transition-colors">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* For Students */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              For Students
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/gigs" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Browse Opportunities
                </Link>
              </li>
              <li>
                <Link to="/register?role=freelancer" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Create Student Profile
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Student Earnings Guide
                </Link>
              </li>
              <li>
                <Link to="/gigs?category=web-development" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Web & App Projects
                </Link>
              </li>
              <li>
                <Link to="/gigs?category=ui-ux-design" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Design & Figma Gigs
                </Link>
              </li>
            </ul>
          </div>

          {/* For Clients */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              For Clients
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login?role=client" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Post a Project
                </Link>
              </li>
              <li>
                <Link to="/freelancers" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Discover Freelancers
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Project Escrow Security
                </Link>
              </li>
              <li>
                <Link to="/register?role=client" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Hire University Talent
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Client Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Trust */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Trust & Security
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-1.5 text-[#D5B1A0]">
                <Shield className="w-3.5 h-3.5 text-[#E9D3C9]" />
                Razorpay Test Integration
              </li>
              <li className="flex items-center gap-1.5 text-[#D5B1A0]">
                <CheckCircle className="w-3.5 h-3.5 text-[#E9D3C9]" />
                Verified Student Badges
              </li>
              <li>
                <a href="#terms" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#privacy" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#disputes" className="text-[#D5B1A0] hover:text-white hover:underline transition-colors">
                  Dispute Resolution Policy
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#64001D] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D5B1A0]">
          <p>© {new Date().getFullYear()} UniGigs Freelance Marketplace Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-[#A4002B] fill-[#A4002B]" /> for university innovators worldwide
          </p>
        </div>
      </div>
    </footer>
  );
}
