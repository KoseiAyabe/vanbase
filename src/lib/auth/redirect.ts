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
