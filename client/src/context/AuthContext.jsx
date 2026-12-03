import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import insforge from '../lib/insforge';

const AuthContext = createContext();

const PENDING_PROFILE_STORAGE_KEY = 'unigigs_pending_onboarding';
const inFlightHydrations = new Map();

function getPendingOnboarding(email) {
  try {
    const raw = localStorage.getItem(PENDING_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.savedAt && Date.now() - parsed.savedAt > 30 * 60 * 1000) {
      localStorage.removeItem(PENDING_PROFILE_STORAGE_KEY);
      return null;
    }
    if (email && parsed.email && parsed.email.toLowerCase() !== email.toLowerCase()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function savePendingOnboarding(payload) {
  try {
    localStorage.setItem(
      PENDING_PROFILE_STORAGE_KEY,
      JSON.stringify({ ...payload, savedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

function clearPendingOnboarding() {
  try {
    localStorage.removeItem(PENDING_PROFILE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

// Ensures app-level profile and role-specific tables exist for an authenticated InsForge user
async function ensureAndHydrateUser(authUser, explicitOnboarding = null) {
  if (!authUser) return null;
  const key = authUser.id;
  if (!explicitOnboarding && inFlightHydrations.has(key)) {
    return inFlightHydrations.get(key);
  }

  const run = (async () => {
    const userId = authUser.id;
    const email = (authUser.email || '').toLowerCase();
    const displayName =
      explicitOnboarding?.full_name ||
      authUser.profile?.name ||
      authUser.name ||
      email.split('@')[0] ||
      'UniGigs Member';

    // 1. Check existing profile row
    let { data: profileRow, error: profileErr } = await insforge.database
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (profileErr) {
      console.warn('Failed to fetch profile:', profileErr.message);
    }

    const pending = explicitOnboarding || getPendingOnboarding(email);

    if (!profileRow) {
      const requestedRole = pending?.role === 'client' ? 'client' : 'freelancer';
      const avatarUrl =
        authUser.profile?.avatar_url ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`;

      const { data: insertedProfile, error: insertErr } = await insforge.database
        .from('profiles')
        .upsert([{
          id: userId,
          full_name: displayName,
          email,
          phone: pending?.phone || '',
          role: requestedRole,
          avatar_url: avatarUrl,
          is_verified: Boolean(authUser.emailVerified ?? true),
          status: 'active'
        }], { onConflict: 'id' })
        .select()
        .single();

      if (insertErr) {
        throw new Error(insertErr.message || 'Could not initialize user profile');
      }

      profileRow = insertedProfile;

      await insforge.database.from('notifications').insert([{
        user_id: userId,
        title: 'Welcome to UniGigs!',
        message: `Welcome aboard, ${displayName}! Complete your profile to unlock all opportunities.`,
        type: 'system',
        link: requestedRole === 'freelancer' ? '/freelancer/profile' : '/client/profile',
        is_read: false
      }]);

      clearPendingOnboarding();
    }

    // 2. Ensure role-specific profile exists and load it
    let roleProfile = {};
    if (profileRow.role === 'freelancer') {
      let { data: fp } = await insforge.database
        .from('freelancer_profiles')
        .select('*, freelancer_skills(skill_id, skills(id, name, category))')
        .eq('user_id', userId)
        .maybeSingle();

      if (!fp) {
        const { data: createdFp } = await insforge.database
          .from('freelancer_profiles')
          .insert([{
            user_id: userId,
            headline: 'Student Freelancer & Emerging Professional',
            about_me: 'Eager to apply university coursework and skills to practical digital projects.',
            college: pending?.college || 'University Campus',
            degree: pending?.degree || 'Bachelor of Science / Technology',
            graduation_year: 2026,
            hourly_rate: 20,
            experience_level: 'beginner',
            profile_completion_percentage: 50
          }])
          .select()
          .single();

        if (createdFp && Array.isArray(pending?.skills) && pending.skills.length > 0) {
          const { data: allSkills } = await insforge.database.from('skills').select('id, name');
          if (allSkills && allSkills.length > 0) {
            const matchedRows = [];
            const seen = new Set();
            pending.skills.forEach((skInput) => {
              const target = String(skInput).trim().toLowerCase();
              const found = allSkills.find(
                (s) => s.id.toLowerCase() === target || s.name.toLowerCase() === target
              );
              if (found && !seen.has(found.id)) {
                seen.add(found.id);
                matchedRows.push({
                  freelancer_id: createdFp.id,
                  skill_id: found.id,
                  proficiency_level: 'intermediate'
                });
              }
            });
            if (matchedRows.length > 0) {
              await insforge.database.from('freelancer_skills').insert(matchedRows);
            }
          }
        }

        const { data: reloadedFp } = await insforge.database
          .from('freelancer_profiles')
          .select('*, freelancer_skills(skill_id, skills(id, name, category))')
          .eq('user_id', userId)
          .maybeSingle();
        fp = reloadedFp || createdFp;
      }

      if (fp) {
        roleProfile = {
          ...fp,
          skills: (fp.freelancer_skills || []).map((fs) => fs.skills).filter(Boolean)
        };
      }
    } else if (profileRow.role === 'client') {
      let { data: cp } = await insforge.database
        .from('client_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (!cp) {
        const { data: createdCp } = await insforge.database
          .from('client_profiles')
          .insert([{
            user_id: userId,
            company_name: pending?.company_name || `${displayName} Ventures`,
            industry: 'Technology & Digital Services',
            company_size: '1-10 employees',
            about_company: 'Collaborating with talented student freelancers.'
          }])
          .select()
          .single();
        cp = createdCp;
      }

      if (cp) roleProfile = cp;
    }

    return {
      id: profileRow.id,
      full_name: profileRow.full_name,
      email: profileRow.email,
      phone: profileRow.phone || '',
      role: profileRow.role,
      avatar_url: profileRow.avatar_url,
      avatar_key: profileRow.avatar_key,
      is_verified: Boolean(profileRow.is_verified || authUser.emailVerified),
      status: profileRow.status || 'active',
      created_at: profileRow.created_at,
      profile: roleProfile
    };
  })();

  if (!explicitOnboarding) {
    inFlightHydrations.set(key, run);
  }
  try {
    return await run;
  } finally {
    inFlightHydrations.delete(key);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateAuth = useCallback(async () => {
    try {
      const { data, error } = await insforge.auth.getCurrentUser();
      if (error || !data?.user) {
        setUser(null);
        return null;
      }

      const hydrated = await ensureAndHydrateUser(data.user);
      if (hydrated?.status === 'suspended') {
        await insforge.auth.signOut();
        setUser(null);
        return null;
      }
      setUser(hydrated);
      return hydrated;
    } catch (err) {
      console.error('Session hydration failed:', err);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  // 1. Login (Freelancer / Client)
  const login = useCallback(async (email, password) => {
    const { data, error } = await insforge.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

    if (error) {
      const errObj = new Error(error.message || 'Invalid email or password.');
      if (error.statusCode === 403 || (error.message || '').toLowerCase().includes('verif')) {
        errObj.code = 'EMAIL_NOT_VERIFIED';
      }
      throw errObj;
    }

    const hydrated = await ensureAndHydrateUser(data.user);
    if (!hydrated) {
      throw new Error('Could not load account profile.');
    }

    if (hydrated.status === 'suspended') {
      await insforge.auth.signOut();
      throw new Error('This account has been suspended by an administrator.');
    }

    if (hydrated.role === 'admin') {
      await insforge.auth.signOut();
      throw new Error('Administrator accounts must sign in through the restricted admin portal.');
    }

    setUser(hydrated);
    return hydrated;
  }, []);

  // 2. Restricted Admin Login
  const adminLogin = useCallback(async (email, password) => {
    const { data, error } = await insforge.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

    if (error) {
      throw new Error(error.message || 'Invalid administrator credentials.');
    }

    const hydrated = await ensureAndHydrateUser(data.user);
    if (!hydrated || hydrated.role !== 'admin') {
      await insforge.auth.signOut();
      throw new Error('Access denied. Administrator privileges required.');
    }

    if (hydrated.status === 'suspended') {
      await insforge.auth.signOut();
      throw new Error('This administrator account has been suspended.');
    }

    setUser(hydrated);
    return hydrated;
  }, []);

  // 3. OAuth Login (Google / GitHub)
  const loginWithOAuth = useCallback(async (provider, role = 'freelancer') => {
    savePendingOnboarding({
      role: role === 'client' ? 'client' : 'freelancer'
    });
    const { error } = await insforge.auth.signInWithOAuth(provider, {
      redirectTo: `${window.location.origin}/login`
    });
    if (error) {
      throw new Error(error.message || `Could not sign in with ${provider}`);
    }
  }, []);

  // 4. Register (InsForge Auth signUp with 6-digit OTP verification)
  const register = useCallback(async (formData) => {
    const cleanEmail = String(formData.email).trim().toLowerCase();
    const onboarding = {
      email: cleanEmail,
      full_name: formData.full_name,
      phone: formData.phone || '',
      role: formData.role === 'client' ? 'client' : 'freelancer',
      college: formData.college || '',
      degree: formData.degree || '',
      skills: formData.skills || [],
      company_name: formData.company_name || ''
    };

    savePendingOnboarding(onboarding);

    const { data, error } = await insforge.auth.signUp({
      email: cleanEmail,
      password: formData.password,
      name: formData.full_name
    });

    if (error) {
      throw new Error(error.message || 'Registration failed');
    }

    // If backend requires verification (6-digit code), keep user in verification flow
    if (data?.requireEmailVerification) {
      return {
        success: true,
        requireEmailVerification: true,
        verifyEmailMethod: data.verifyEmailMethod || 'code',
        email: cleanEmail,
        message: 'A 6-digit verification code has been sent to your email address.'
      };
    }

    // If auto-signed in without email verification, hydrate profile immediately
    if (data?.accessToken && data?.user) {
      const hydrated = await ensureAndHydrateUser(data.user, onboarding);
      setUser(hydrated);
      return {
        success: true,
        requireEmailVerification: false,
        user: hydrated
      };
    }

    return {
      success: true,
      requireEmailVerification: true,
      verifyEmailMethod: 'code',
      email: cleanEmail
    };
  }, []);

  // 5. Verify Email (6-digit OTP code) -> automatically signs user in
  const verifyEmail = useCallback(async ({ email, otp }) => {
    const cleanEmail = String(email).trim().toLowerCase();
    const { data, error } = await insforge.auth.verifyEmail({
      email: cleanEmail,
      otp: String(otp).trim()
    });

    if (error) {
      throw new Error(error.message || 'Invalid or expired verification code.');
    }

    let hydrated = null;
    if (data?.user) {
      hydrated = await ensureAndHydrateUser(data.user);
      setUser(hydrated);
    }

    return {
      success: true,
      message: 'Email verified! Your account is now active.',
      user: hydrated
    };
  }, []);

  // 6. Resend Verification Code
  const resendVerification = useCallback(async (email) => {
    const cleanEmail = String(email).trim().toLowerCase();
    const { error } = await insforge.auth.resendVerificationEmail({
      email: cleanEmail
    });
    if (error) {
      throw new Error(error.message || 'Failed to resend verification email.');
    }
    return {
      success: true,
      message: `A fresh 6-digit verification code was sent to ${cleanEmail}.`
    };
  }, []);

  // 7. Forgot Password (sends 6-digit reset code)
  const forgotPassword = useCallback(async (email) => {
    const cleanEmail = String(email).trim().toLowerCase();
    const { error } = await insforge.auth.sendResetPasswordEmail({
      email: cleanEmail
    });
    if (error) {
      throw new Error(error.message || 'Could not send reset code.');
    }
    return {
      success: true,
      resetPasswordMethod: 'code',
      message: 'If an account with that email exists, a 6-digit password reset code has been sent.'
    };
  }, []);

  // 8. Reset Password (exchange 6-digit code -> reset password)
  const resetPassword = useCallback(async ({ email, code, new_password }) => {
    const cleanEmail = String(email).trim().toLowerCase();
    const { data: exchangeData, error: exchangeError } = await insforge.auth.exchangeResetPasswordToken({
      email: cleanEmail,
      code: String(code).trim()
    });

    if (exchangeError || !exchangeData?.token) {
      throw new Error(exchangeError?.message || 'Invalid or expired reset code.');
    }

    const { error: resetError } = await insforge.auth.resetPassword({
      newPassword: new_password,
      otp: exchangeData.token
    });

    if (resetError) {
      throw new Error(resetError.message || 'Could not update password.');
    }

    return {
      success: true,
      message: 'Your password has been reset successfully. You can now sign in.'
    };
  }, []);

  // 9. Logout
  const logout = useCallback(async () => {
    try {
      await insforge.auth.signOut();
    } catch {
      // Clear local auth state regardless
    } finally {
      setUser(null);
      clearPendingOnboarding();
    }
  }, []);

  // 10. Refresh User Profile
  const refreshUser = useCallback(async () => {
    await hydrateAuth();
  }, [hydrateAuth]);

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
    loginWithOAuth,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    logout,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
