"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    const { data } = await supabaseAuth.auth.getSession();
    const session = data.session;
    if (!session) {
      setEmail(null);
      setProfile(null);
      setIsLoading(false);
      return;
    }

    setEmail(session.user?.email ?? null);

    const res = await fetch("/api/profile/me", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.ok) {
      const payload = await res.json();
      setProfile(payload?.profile ?? null);
    }
    setIsLoading(false);
  }, []);

  const clear = useCallback(() => {
    setEmail(null);
    setProfile(null);
  }, []);

  useEffect(() => {
    fetchProfile();

    const { data: listener } = supabaseAuth.auth.onAuthStateChange(
      (event) => {
        if (event === "SIGNED_OUT") {
          clear();
        }
      },
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [fetchProfile, clear]);

  const value = useMemo(
    () => ({ email, profile, isLoading, setProfile, fetchProfile, clear }),
    [email, profile, isLoading, setProfile, fetchProfile, clear],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
