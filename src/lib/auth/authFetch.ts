import { supabaseAuth } from "@/lib/supabase/client";

/** Access token of the signed-in user, or null when nobody is signed in */
export async function getAccessToken(): Promise<string | null> {
  const { data } = await supabaseAuth.auth.getSession();
  return data.session?.access_token ?? null;
}

/**
 * fetch() for the app's own API routes, sending the user's access token as a Bearer token.
 * Resolves to null when nobody is signed in, so the caller decides what that means
 * (send the user to the login page, or treat it as "nothing saved").
 */
export async function authFetch(
  input: string,
  init: RequestInit = {},
): Promise<Response | null> {
  const token = await getAccessToken();
  if (!token) return null;

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return fetch(input, { ...init, headers });
}
