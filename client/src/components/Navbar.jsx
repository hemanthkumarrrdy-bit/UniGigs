import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import {
  Briefcase,
  Search,
  Bell,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  PlusCircle,
  LayoutDashboard,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isFreelancer, isClient, isAdmin, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { unreadNotifCount, setUnreadNotifCount } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      api.get('/notifications')
        .then(res => {
          if (res.data.success) {
            setNotifications(res.data.notifications.slice(0, 5));
            setUnreadNotifCount(res.data.unreadCount);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, setUnreadNotifCount]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setUserDropdownOpen(false);
  };

  const getDashboardLink = () => {
    if (isAdmin) return '/admin/dashboard';
    if (isClient) return '/client/dashboard';
    return '/freelancer/dashboard';
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setUnreadNotifCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (e) {}
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 dark:bg-[#30121B]/95 backdrop-blur-md border-b border-[#E8DAD5] dark:border-[#450014] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] flex items-center justify-center shadow-md shadow-[#A4002B]/20 group-hover:scale-105 transition-transform">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-[#A4002B] dark:text-[#FAF5F2]">
                  UniGigs
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#756A6D] dark:text-[#D5B1A0] font-semibold -mt-1">
                  Student Marketplace
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-1 ml-8">
              <Link
                to="/gigs"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === '/gigs'
                    ? 'text-[#A4002B] dark:text-white bg-[#FAF5F2] dark:bg-[#1D0B11] font-semibold'
                    : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11]'
                }`}
              >
                Explore Gigs
              </Link>
              <Link
                to="/freelancers"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === '/freelancers'
                    ? 'text-[#A4002B] dark:text-white bg-[#FAF5F2] dark:bg-[#1D0B11] font-semibold'
                    : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11]'
                }`}
              >
                Find Freelancers
              </Link>
              <Link
                to="/how-it-works"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === '/how-it-works'
                    ? 'text-[#A4002B] dark:text-white bg-[#FAF5F2] dark:bg-[#1D0B11] font-semibold'
                    : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11]'
                }`}
              >
                How It Works
              </Link>
            </div>
          </div>

          {/* Right Action Icons & Auth */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            {isAuthenticated ? (
              <>
                {/* Notifications Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setUserDropdownOpen(false);
                    }}
                    className="relative p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse" />
                    )}
                  </button>

                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-4 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                        <span className="font-semibold text-slate-900 dark:text-white text-sm">
                          Notifications ({unreadNotifCount})
                        </span>
                        {unreadNotifCount > 0 && (
                          <button
                            onClick={markAllRead}
                            className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-72 overflow-y-auto mt-2">
                        {notifications.length === 0 ? (
                          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                            No notifications yet
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <Link
                              key={n.id}
                              to={n.link || '#'}
                              onClick={() => setNotifDropdownOpen(false)}
                              className={`block p-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl transition-colors ${
                                !n.is_read ? 'bg-primary-50/50 dark:bg-primary-950/20' : ''
                              }`}
                            >
                              <div className="flex items-start gap-2">
                                <div className="mt-0.5 w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                                <div>
                                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                    {n.title}
                                  </p>
                                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">
                                    {n.message}
                                  </p>
                                  <span className="text-[10px] text-slate-400 mt-1 block">
                                    {new Date(n.created_at).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Post a Project CTA for Clients */}
                {isClient && (
                  <Link
                    to="/client/post-project"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-accent-500 hover:bg-accent-600 text-white shadow-sm transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Post Project
                  </Link>
                )}

                {/* User Avatar Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setUserDropdownOpen(!userDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-primary-500/20 transition-all"
                  >
                    <img
                      src={user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                      alt={user?.full_name}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-primary-500"
                    />
                    <ChevronDown className="w-4 h-4 text-slate-500 dark:text-[#D5B1A0] hidden sm:block" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {user?.full_name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                          {user?.role} Account
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          to={getDashboardLink()}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                        >
                          <LayoutDashboard className="w-4 h-4 text-primary-500" />
                          Dashboard
                        </Link>
                        <Link
                          to={isAdmin ? '/admin/settings' : (isFreelancer ? '/freelancer/profile' : '/client/profile')}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                        >
                          <User className="w-4 h-4 text-secondary-500" />
                          {isAdmin ? 'Platform Settings' : 'My Profile'}
                        </Link>
                      </div>

                      <div className="pt-1 border-t border-slate-100 dark:border-slate-700">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Guest Actions */
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#292126] dark:text-[#FAF5F2] hover:text-[#A4002B] dark:hover:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11] transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#A4002B] hover:bg-[#450014] text-white shadow-sm shadow-[#A4002B]/20 transition-all"
                >
                  Sign Up
                </Link>
                <Link
                  to="/register?role=client"
                  className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#D5B1A0] hover:bg-[#E9D3C9] text-[#450014] transition-colors"
                >
                  Post a Project
                </Link>
              </div>
            )}

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-500 dark:text-[#D5B1A0] hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-6 space-y-2">
          <Link
            to="/gigs"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Explore Gigs
          </Link>
          <Link
            to="/freelancers"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Find Freelancers
          </Link>
          <Link
            to="/how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            How It Works
          </Link>

          {isAuthenticated ? (
            <Link
              to={getDashboardLink()}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-base font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/40"
            >
              Go to Dashboard
            </Link>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
