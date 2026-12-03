"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { getGuardRedirect } from "@/lib/auth/redirect";

type GuardOptions = {
  // Pages that post or list the user's own content also need a username
  requireProfile?: boolean;
};

/**
 * Sends signed-out users to the login page, and users without a username to the profile
 * setup page, then back here afterwards. Reads the state kept by AuthContext.
 */
export function useAuthGuard({ requireProfile = true }: GuardOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, profile, isLoading } = useAuth();

  const query = searchParams?.toString();
  const redirectTo = getGuardRedirect(
    {
      isLoading,
      signedIn: user !== null,
      hasUsername: Boolean(profile?.username),
      requireProfile,
    },
    query ? `${pathname}?${query}` : pathname,
  );

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  return { isChecking: isLoading || redirectTo !== null };
}
