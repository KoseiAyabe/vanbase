"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { supabaseAuth } from "@/lib/supabase/client";

type GuardOptions = {
  requireProfile?: boolean;
};

export type ProfileData = {
  id: string;
  username: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export function useAuthGuard(options: GuardOptions = {}) {
  const { requireProfile = true } = options;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isChecking, setIsChecking] = useState(true);

  const nextPath = useMemo(() => {
    const query = searchParams?.toString();
    return query ? `${pathname}?${query}` : pathname;
  }, [pathname, searchParams]);

  useEffect(() => {
    let isMounted = true;

    const run = async () => {
      const { data } = await supabaseAuth.auth.getSession();
      if (!data.session) {
        if (isMounted) {
          router.replace(
            `/login?next=${encodeURIComponent(nextPath)}&notice=login_required`,
          );
        }
        return;
      }

      if (!requireProfile) {
        if (isMounted) {
          setIsChecking(false);
        }
        return;
      }

      const response = await fetch("/api/profile/me", {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      });

      if (!response.ok) {
        if (isMounted) {
          if (response.status === 401) {
            router.replace(
              `/login?next=${encodeURIComponent(nextPath)}&notice=login_required`,
            );
          } else {
            router.replace(
              `/mypage/profile?next=${encodeURIComponent(nextPath)}`,
            );
          }
        }
        return;
      }

      const payload = await response.json();
      const profile: ProfileData | null = payload?.profile ?? null;

      if (!profile?.username) {
        if (isMounted) {
          router.replace(
            `/mypage/profile?next=${encodeURIComponent(nextPath)}`,
          );
        }
        return;
      }

      if (isMounted) {
        setIsChecking(false);
      }
    };

    run();

    return () => {
      isMounted = false;
    };
  }, [nextPath, requireProfile, router]);

  return { isChecking };
}
