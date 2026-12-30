import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { signOutUser } from '../services/authService';
import { fetchStudentProfile, updateStudentProfile } from '../services/profileService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileSynced, setProfileSynced] = useState(false);
  const [needsProfileMigration, setNeedsProfileMigration] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  const loadProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      setProfileSynced(false);
      setNeedsProfileMigration(false);
      return;
    }
    const result = await fetchStudentProfile(userId);
    setProfile(result.profile);
    setProfileSynced(result.synced);
    setNeedsProfileMigration(result.needsMigration);
  }, []);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setPasswordRecovery(false);
      }

      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setAuthLoading(false);

      if (nextSession?.user?.id) {
        loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
        setProfileSynced(false);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) console.error('Session error:', error.message);

        const initialSession = data?.session ?? null;
        setSession(initialSession);
        setUser(initialSession?.user ?? null);
        setAuthLoading(false);

        if (initialSession?.user?.id) {
          loadProfile(initialSession.user.id);
        }
      })
      .catch((error) => {
        console.error('Unable to retrieve session:', error);
        if (mounted) {
          setSession(null);
          setUser(null);
          setAuthLoading(false);
        }
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await signOutUser();
    setSession(null);
    setUser(null);
    setProfile(null);
    setProfileSynced(false);
    setPasswordRecovery(false);
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user?.id) return { synced: false, needsMigration: false };
      const result = await updateStudentProfile(user.id, updates);
      if (result.profile) {
        setProfile((prev) => ({ ...(prev || {}), ...result.profile }));
      }
      setProfileSynced(result.synced);
      setNeedsProfileMigration(result.needsMigration);
      return result;
    },
    [user?.id]
  );

  const value = {
    session,
    user,
    profile,
    profileSynced,
    needsProfileMigration,
    authLoading,
    passwordRecovery,
    clearPasswordRecovery: () => setPasswordRecovery(false),
    refreshProfile: () => loadProfile(user?.id),
    updateProfile,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
