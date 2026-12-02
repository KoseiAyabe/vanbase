const DEFAULT_REDIRECT_PATH = "/mypage";
const PLACEHOLDER_ORIGIN = "https://vanbase.invalid";

// Accepts only same-origin paths, so a crafted ?next= cannot send users to another site.
// Resolving against a placeholder origin also catches tricks like "//evil.com" or "/\tevil.com".
export function getSafeRedirectPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/")) return DEFAULT_REDIRECT_PATH;

  try {
    const url = new URL(value, PLACEHOLDER_ORIGIN);
    if (url.origin !== PLACEHOLDER_ORIGIN) return DEFAULT_REDIRECT_PATH;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_REDIRECT_PATH;
  }
}

type GuardState = {
  isLoading: boolean;
  signedIn: boolean;
  hasUsername: boolean;
  requireProfile: boolean;
};

/**
 * Where a page behind useAuthGuard should send the user, or null to let them stay.
 * Both destinations bring the user back to currentPath afterwards.
 */
export function getGuardRedirect(
  state: GuardState,
  currentPath: string,
): string | null {
  if (state.isLoading) return null;

  const next = encodeURIComponent(currentPath);
  if (!state.signedIn) return `/login?next=${next}&notice=login_required`;
  if (state.requireProfile && !state.hasUsername) {
    return `/mypage/profile?next=${next}`;
  }
  return null;
}
