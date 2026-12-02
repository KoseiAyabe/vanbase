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
import { authFetch } from "@/lib/auth/authFetch";
import { supabaseAuth } from "@/lib/supabase/client";

export type ProfileData = {
  id: string;
  username: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type AuthUser = {
  id: string;
  email: string | null;
};

type AuthState = {
  // Signed-in user from the Supabase session, or null when signed out
  user: AuthUser | null;
  // Profile row of the user; null when signed out or before the first profile is saved
  profile: ProfileData | null;
  // True until the session (and, when signed in, the profile) has been loaded once
  isLoading: boolean;
  // Loads the profile from the server; call it after the profile changes
  refreshProfile: () => Promise<ProfileData | null>;
};

const AuthContext = createContext<AuthState>({
  user: null,
  profile: null,
  isLoading: true,
  refreshProfile: async () => null,
});

// The profile of the last signed-in user is kept for the tab, so the header can show
// the avatar right away on a full page load while the fresh profile is fetched
const PROFILE_CACHE_KEY = "vanbase_profile";

function readCachedProfile(userId: string): ProfileData | null {
  try {
    const raw = sessionStorage.getItem(PROFILE_CACHE_KEY);
    const cached = raw ? (JSON.parse(raw) as ProfileData) : null;
    return cached?.id === userId ? cached : null;
  } catch {
    return null;
  }
}

function writeCachedProfile(profile: ProfileData | null) {
  try {
    if (profile) {
      sessionStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
    } else {
      sessionStorage.removeItem(PROFILE_CACHE_KEY);
    }
  } catch {
    // sessionStorage can be unavailable (private mode, blocked storage)
  }
}

/** Fetch the profile of the signed-in user; throws when the request fails */
async function fetchMyProfile(): Promise<ProfileData | null> {
  const res = await authFetch("/api/profile/me");
  if (!res) return null;
  if (!res.ok) throw new Error(`Failed to load the profile (${res.status})`);
  const payload: { profile: ProfileData | null } = await res.json();
  return payload.profile;
}

function toAuthUser(session: Session | null): AuthUser | null {
  return session
    ? { id: session.user.id, email: session.user.email ?? null }
    : null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const fresh = await fetchMyProfile();
    setProfile(fresh);
    writeCachedProfile(fresh);
    return fresh;
  }, []);

  useEffect(() => {
    const signIn = async (session: Session) => {
      setUser(toAuthUser(session));

      const cached = readCachedProfile(session.user.id);
      if (cached) {
        setProfile(cached);
        setIsLoading(false);
      }

      try {
        await refreshProfile();
      } catch {
        // Keep the cached profile; pages that need it fetch it again
      } finally {
        setIsLoading(false);
      }
    };

    const signOut = () => {
      setUser(null);
      setProfile(null);
      writeCachedProfile(null);
      setIsLoading(false);
    };

    // INITIAL_SESSION fires right after subscribing, so this also covers the first load
    const { data: listener } = supabaseAuth.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT" || !session) {
          signOut();
          return;
        }
        if (event === "INITIAL_SESSION" || event === "SIGNED_IN") {
          // Deferred: supabase-js advises against awaiting work inside this callback
          setTimeout(() => void signIn(session), 0);
          return;
        }
        if (event === "USER_UPDATED") setUser(toAuthUser(session));
      },
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [refreshProfile]);

  const value = useMemo(
    () => ({ user, profile, isLoading, refreshProfile }),
    [user, profile, isLoading, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
