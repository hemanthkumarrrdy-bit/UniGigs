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

  const handleLogout = async () => {
    await logout();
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
          className="fixed inset-0 bg-[#450014]/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar aside */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-[#30121B] border-r border-[#E8DAD5] dark:border-[#450014] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 px-6 border-b border-[#E8DAD5] dark:border-[#450014] flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#A4002B] to-[#64001D] flex items-center justify-center shadow-md shadow-[#A4002B]/20">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-[#A4002B] to-[#64001D] dark:from-[#FAF5F2] dark:to-[#D5B1A0] bg-clip-text text-transparent">
              UniGigs
            </span>
          </NavLink>
        </div>

        {/* User Mini Card */}
        <div className="px-4 py-3 mx-3 my-3 bg-[#FAF5F2] dark:bg-[#1D0B11] rounded-xl border border-[#E8DAD5] dark:border-[#450014] flex items-center gap-3">
          <img
            src={user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
            alt={user?.full_name}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-[#A4002B]"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#292126] dark:text-white truncate">
              {user?.full_name}
            </p>
            <p className="text-[11px] text-[#756A6D] dark:text-[#D5B1A0] capitalize truncate flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#258451] inline-block" />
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
                      ? 'bg-[#A4002B] text-white shadow-sm shadow-[#A4002B]/30'
                      : link.highlight
                      ? 'bg-[#D5B1A0] text-[#450014] font-semibold hover:bg-[#E9D3C9]'
                      : 'text-[#756A6D] dark:text-[#D5B1A0] hover:text-[#A4002B] dark:hover:text-white hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11]'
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
        <div className="p-3 border-t border-[#E8DAD5] dark:border-[#450014]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#C62828] dark:text-rose-400 hover:bg-[#FAF5F2] dark:hover:bg-[#1D0B11] rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
