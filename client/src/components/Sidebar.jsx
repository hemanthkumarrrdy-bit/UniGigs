import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  User,
  FolderKanban,
  Search,
  FileText,
  Briefcase,
  MessageSquare,
  DollarSign,
  Star,
  Bell,
  Settings,
  LogOut,
  PlusCircle,
  Users,
  ShieldCheck,
  AlertTriangle,
  Receipt,
  Sliders
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { user, isFreelancer, isClient, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Nav configurations based on role
  const freelancerLinks = [
    { name: 'Dashboard', path: '/freelancer/dashboard', icon: LayoutDashboard },
    { name: 'My Profile', path: '/freelancer/profile', icon: User },
    { name: 'My Portfolio', path: '/freelancer/portfolio', icon: FolderKanban },
    { name: 'Explore Gigs', path: '/freelancer/explore', icon: Search },
    { name: 'My Applications', path: '/freelancer/applications', icon: FileText },
    { name: 'Active Contracts', path: '/freelancer/contracts', icon: Briefcase },
    { name: 'Messages', path: '/freelancer/messages', icon: MessageSquare },
    { name: 'Earnings & Payouts', path: '/freelancer/earnings', icon: DollarSign },
    { name: 'Reviews', path: '/freelancer/reviews', icon: Star },
    { name: 'Notifications', path: '/freelancer/notifications', icon: Bell },
    { name: 'Settings', path: '/freelancer/settings', icon: Settings },
  ];

  const clientLinks = [
    { name: 'Dashboard', path: '/client/dashboard', icon: LayoutDashboard },
    { name: 'My Business Profile', path: '/client/profile', icon: User },
    { name: 'Post a Project', path: '/client/post-project', icon: PlusCircle, highlight: true },
    { name: 'My Projects', path: '/client/projects', icon: Briefcase },
    { name: 'Applications', path: '/client/applications', icon: FileText },
    { name: 'Find Freelancers', path: '/client/freelancers', icon: Search },
    { name: 'Hired Contracts', path: '/client/contracts', icon: FolderKanban },
    { name: 'Messages', path: '/client/messages', icon: MessageSquare },
    { name: 'Payments & Escrow', path: '/client/payments', icon: DollarSign },
    { name: 'Reviews', path: '/client/reviews', icon: Star },
    { name: 'Notifications', path: '/client/notifications', icon: Bell },
    { name: 'Settings', path: '/client/settings', icon: Settings },
  ];

  const adminLinks = [
    { name: 'Admin Analytics', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Users Management', path: '/admin/users', icon: Users },
    { name: 'Project Moderation', path: '/admin/projects', icon: Briefcase },
    { name: 'Disputes', path: '/admin/disputes', icon: AlertTriangle },
    { name: 'Transactions', path: '/admin/transactions', icon: Receipt },
    { name: 'Platform Settings', path: '/admin/settings', icon: Sliders },
  ];

  const links = isAdmin ? adminLinks : (isClient ? clientLinks : freelancerLinks);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar aside */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-secondary-500 flex items-center justify-center shadow-md shadow-primary-500/20">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
              UniGigs
            </span>
          </NavLink>
        </div>

        {/* User Mini Card */}
        <div className="px-4 py-3 mx-3 my-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <img
            src={user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
            alt={user?.full_name}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {user?.full_name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize truncate flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              {user?.role} Portal
            </p>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-sm shadow-primary-500/30'
                      : link.highlight
                      ? 'bg-accent-50 dark:bg-accent-950/30 text-accent-600 dark:text-accent-400 font-semibold hover:bg-accent-100 dark:hover:bg-accent-900/40'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{link.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
