import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, Sun, Moon, Bell } from 'lucide-react';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#FAF5F2] dark:bg-[#1D0B11] text-[#292126] dark:text-[#FFF5F3] flex transition-colors">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#30121B]/95 backdrop-blur-md border-b border-[#E8DAD5] dark:border-[#450014] flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#756A6D] dark:text-[#D5B1A0] hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#292126] dark:text-white capitalize">
                {user?.role} Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-[#756A6D] hover:text-[#292126] dark:text-[#D5B1A0] dark:hover:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11] transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5 text-[#D69A32]" /> : <Moon className="w-5 h-5" />}
            </button>

            {user?.role !== 'admin' && (
              <Link
                to={user?.role === 'freelancer' ? '/freelancer/notifications' : '/client/notifications'}
                className="p-2 rounded-lg text-[#756A6D] hover:text-[#292126] dark:text-[#D5B1A0] dark:hover:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11] transition-colors"
              >
                <Bell className="w-5 h-5" />
              </Link>
            )}

            <div className="h-6 w-px bg-[#E8DAD5] dark:bg-[#450014] hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <img
                src={user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                alt={user?.full_name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-[#A4002B]"
              />
              <span className="text-xs font-semibold text-[#292126] dark:text-[#FAF5F2] hidden sm:block">
                {user?.full_name}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
