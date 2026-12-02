"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabaseAuth } from "@/lib/supabase/client";
import type { ProfileData } from "@/lib/auth/useAuthGuard";

type AuthState = {
  email: string | null;
  profile: ProfileData | null;
  isLoading: boolean;
  setProfile: (profile: ProfileData | null) => void;
  fetchProfile: () => Promise<void>;
  clear: () => void;
};

const AuthContext = createContext<AuthState>({
  email: null,
  profile: null,
  isLoading: true,
  setProfile: () => {},
  fetchProfile: async () => {},
  clear: () => {},
});

const SESSION_PROFILE_KEY = "vanbase_profile";

function loadCachedProfile(): ProfileData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_PROFILE_KEY);
    return raw ? (JSON.parse(raw) as ProfileData) : null;
  } catch {
    return null;
  }
}

function saveCachedProfile(profile: ProfileData | null) {
  if (typeof window === "undefined") return;
  try {
    if (profile) {
      sessionStorage.setItem(SESSION_PROFILE_KEY, JSON.stringify(profile));
    } else {
      sessionStorage.removeItem(SESSION_PROFILE_KEY);
    }
  } catch {
    // sessionStorage may be unavailable
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfileState] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setProfile = useCallback((p: ProfileData | null) => {
    setProfileState(p);
    saveCachedProfile(p);
  }, []);

  const loadProfile = useCallback(
    async (session: Session | null) => {
      if (!session) {
        setEmail(null);
        setProfile(null);
        setIsLoading(false);
        return;
      }

      setEmail(session.user?.email ?? null);

      // Use cached profile if available to avoid an API call
      const cached = loadCachedProfile();
      if (cached) {
        setProfileState(cached);
        setIsLoading(false);
        return;
      }

      const res = await fetch("/api/profile/me", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) {
        const payload = await res.json();
        setProfile(payload?.profile ?? null);
      }
      setIsLoading(false);
    },
    [setProfile],
  );

  const fetchProfile = useCallback(async () => {
    const { data } = await supabaseAuth.auth.getSession();
    await loadProfile(data.session);
  }, [loadProfile]);

  const clear = useCallback(() => {
    setEmail(null);
    setProfile(null);
  }, [setProfile]);

  useEffect(() => {
    // INITIAL_SESSION fires right after subscribing, so this also covers the first load
    const { data: listener } = supabaseAuth.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT") {
          clear();
          return;
        }
        if (event === "INITIAL_SESSION" || event === "SIGNED_IN") {
          // Deferred: supabase-js advises against awaiting work inside this callback
          setTimeout(() => void loadProfile(session), 0);
        }
      },
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadProfile, clear]);

  const value = useMemo(
    () => ({ email, profile, isLoading, setProfile, fetchProfile, clear }),
    [email, profile, isLoading, setProfile, fetchProfile, clear],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
