import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Briefcase, ArrowLeft, Sun, Moon } from 'lucide-react';

export default function AuthLayout() {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#292126] dark:text-[#FFF5F3] transition-colors">
      {/* Minimal Distraction-Free Header */}
      <header className="w-full px-4 sm:px-8 h-16 flex items-center justify-between max-w-6xl mx-auto">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] flex items-center justify-center shadow-sm shadow-[#A4002B]/20 group-hover:scale-105 transition-transform">
            <Briefcase className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#A4002B] dark:text-[#FAF5F2]">
            UniGigs
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white hover:bg-white/70 dark:hover:bg-[#30121B] transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#D69A32]" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/70 dark:hover:bg-[#30121B]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Centered Auth Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      {/* Minimal Footer */}
      <footer className="py-5 text-center text-[11px] text-[#756A6D] dark:text-[#D5B1A0]/70">
        © {new Date().getFullYear()} UniGigs. Secure University Freelance Marketplace.
      </footer>
    </div>
  );
}
