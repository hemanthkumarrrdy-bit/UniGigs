import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { RefreshCw } from 'lucide-react';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import ExploreGigsPage from './pages/ExploreGigsPage';
import GigDetailsPage from './pages/GigDetailsPage';
import FreelancersPage from './pages/FreelancersPage';
import FreelancerProfilePage from './pages/FreelancerProfilePage';
import HowItWorksPage from './pages/HowItWorksPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Freelancer Pages
import FreelancerDashboard from './pages/freelancer/FreelancerDashboard';
import FreelancerProfile from './pages/freelancer/FreelancerProfile';
import FreelancerPortfolio from './pages/freelancer/FreelancerPortfolio';
import FreelancerApplications from './pages/freelancer/FreelancerApplications';
import FreelancerContracts from './pages/freelancer/FreelancerContracts';
import FreelancerContractDetail from './pages/freelancer/FreelancerContractDetail';
import FreelancerEarnings from './pages/freelancer/FreelancerEarnings';
import FreelancerReviews from './pages/freelancer/FreelancerReviews';
import FreelancerMessages from './pages/freelancer/FreelancerMessages';
import FreelancerNotifications from './pages/freelancer/FreelancerNotifications';
import FreelancerSettings from './pages/freelancer/FreelancerSettings';

// Client Pages
import ClientDashboard from './pages/client/ClientDashboard';
import ClientProfile from './pages/client/ClientProfile';
import PostProjectPage from './pages/client/PostProjectPage';
import ClientProjects from './pages/client/ClientProjects';
import ClientApplications from './pages/client/ClientApplications';
import ClientContracts from './pages/client/ClientContracts';
import ClientContractDetail from './pages/client/ClientContractDetail';
import ClientPayments from './pages/client/ClientPayments';
import ClientReviews from './pages/client/ClientReviews';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProjects from './pages/admin/AdminProjects';
import AdminDisputes from './pages/admin/AdminDisputes';
import AdminTransactions from './pages/admin/AdminTransactions';
import AdminSettings from './pages/admin/AdminSettings';

// Route Guard Component with Role-Based Access Control
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF5F2] dark:bg-[#1D0B11] gap-3">
        <RefreshCw className="w-8 h-8 text-[#A4002B] animate-spin" />
        <span className="text-xs font-semibold text-[#756A6D] dark:text-[#D5B1A0]">
          Verifying security session...
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    // If route is restricted to administrators, send directly to admin portal
    if (allowedRoles && allowedRoles.includes('admin') && !allowedRoles.includes('freelancer') && !allowedRoles.includes('client')) {
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Cross-role boundary protection
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user?.role === 'client') return <Navigate to="/client/dashboard" replace />;
    return <Navigate to="/freelancer/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public Pages wrapped in MainLayout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/gigs" element={<ExploreGigsPage />} />
        <Route path="/gigs/:id" element={<GigDetailsPage />} />
        <Route path="/freelancers" element={<FreelancersPage />} />
        <Route path="/freelancers/:id" element={<FreelancerProfilePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
      </Route>

      {/* Distraction-Free Authentication Pages */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Freelancer Dashboard Protected Routes */}
      <Route
        path="/freelancer"
        element={
          <ProtectedRoute allowedRoles={['freelancer']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<FreelancerDashboard />} />
        <Route path="profile" element={<FreelancerProfile />} />
        <Route path="portfolio" element={<FreelancerPortfolio />} />
        <Route path="explore" element={<ExploreGigsPage />} />
        <Route path="applications" element={<FreelancerApplications />} />
        <Route path="contracts" element={<FreelancerContracts />} />
        <Route path="contracts/:id" element={<FreelancerContractDetail />} />
        <Route path="earnings" element={<FreelancerEarnings />} />
        <Route path="reviews" element={<FreelancerReviews />} />
        <Route path="messages" element={<FreelancerMessages />} />
        <Route path="notifications" element={<FreelancerNotifications />} />
        <Route path="settings" element={<FreelancerSettings />} />
      </Route>

      {/* Client Dashboard Protected Routes */}
      <Route
        path="/client"
        element={
          <ProtectedRoute allowedRoles={['client']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ClientDashboard />} />
        <Route path="profile" element={<ClientProfile />} />
        <Route path="post-project" element={<PostProjectPage />} />
        <Route path="projects" element={<ClientProjects />} />
        <Route path="applications" element={<ClientApplications />} />
        <Route path="freelancers" element={<FreelancersPage />} />
        <Route path="contracts" element={<ClientContracts />} />
        <Route path="contracts/:id" element={<ClientContractDetail />} />
        <Route path="payments" element={<ClientPayments />} />
        <Route path="reviews" element={<ClientReviews />} />
        <Route path="messages" element={<FreelancerMessages />} />
        <Route path="notifications" element={<FreelancerNotifications />} />
        <Route path="settings" element={<FreelancerSettings />} />
      </Route>

      {/* Dedicated Admin Login */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Admin Panel Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="disputes" element={<AdminDisputes />} />
        <Route path="transactions" element={<AdminTransactions />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Fallback Catch-all redirect to Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
