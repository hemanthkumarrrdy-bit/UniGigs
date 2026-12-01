import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { registerSessionExpiredHandler } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      setUser(null);
    });
    return () => registerSessionExpiredHandler(null);
  }, []);

  // Restore session on application load using HttpOnly cookies
  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        // Ensure CSRF token cookie is initialized
        await api.get('/auth/csrf-token').catch(() => {});
        const res = await api.get('/auth/me');
        if (res.data.success && isMounted) {
          setUser(res.data.user);
        }
      } catch (err) {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  // 1. Login (Freelancer / Client)
  const login = useCallback(async (email, password, rememberMe = false) => {
    const res = await api.post('/auth/login', {
      email,
      password,
      remember_me: rememberMe
    });

    if (res.data.success) {
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.data.message || 'Sign in failed');
  }, []);

  // 2. Restricted Admin Login
  const adminLogin = useCallback(async (email, password) => {
    const res = await api.post('/auth/admin-login', { email, password });
    if (res.data.success) {
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.data.message || 'Administrator authentication failed');
  }, []);

  // 3. Register
  const register = useCallback(async (formData) => {
    const res = await api.post('/auth/register', formData);
    if (res.data.success) {
      return res.data;
    }
    throw new Error(res.data.message || 'Registration failed');
  }, []);

  // 4. Verify Email
  const verifyEmail = useCallback(async (verificationToken) => {
    const res = await api.post('/auth/verify-email', { token: verificationToken });
    if (res.data.success) {
      if (res.data.user) {
        // Only update active user if already logged in as same user
        setUser((prev) => (prev && prev.id === res.data.user.id ? res.data.user : prev));
      }
      return res.data;
    }
    throw new Error(res.data.message || 'Email verification failed');
  }, []);

  // 5. Resend Verification
  const resendVerification = useCallback(async (email) => {
    const res = await api.post('/auth/resend-verification', { email });
    return res.data;
  }, []);

  // 6. Forgot Password
  const forgotPassword = useCallback(async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  }, []);

  // 7. Reset Password
  const resetPassword = useCallback(async ({ token: resetToken, new_password, confirm_password }) => {
    const res = await api.post('/auth/reset-password', {
      token: resetToken,
      new_password,
      confirm_password
    });
    return res.data;
  }, []);

  // 8. Logout
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local auth state even if network request fails
    } finally {
      setUser(null);
    }
  }, []);

  // 9. Refresh User Profile
  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.user);
      }
    } catch {
      // Ignore silent refresh failures
    }
  }, []);

  // 10. Quick Demo Login Helper
  const demoLogin = useCallback(async (role) => {
    if (role === 'admin') {
      return await adminLogin('admin@unigigs.com', 'Admin@123');
    }

    const email = role === 'client' ? 'client@unigigs.com' : 'freelancer@unigigs.com';
    const password = 'Password@123';
    return await login(email, password, false);
  }, [adminLogin, login]);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isFreelancer: user?.role === 'freelancer',
    isClient: user?.role === 'client',
    isAdmin: user?.role === 'admin',
    isVerified: Boolean(user?.is_verified),
    login,
    adminLogin,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    logout,
    refreshUser,
    demoLogin
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
