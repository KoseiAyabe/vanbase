/**
 * How VanBase talks to Supabase: one way for each kind of work.
 *
 * 1. Public reads (lists, detail pages): lib/{rent,job,market}.ts call supabaseFetch(),
 *    which queries PostgREST with the anon key. RLS returns only public posts.
 * 2. Creating and editing posts: the browser calls the create_* and update_* RPCs through
 *    `supabase` with the user's session. The functions check auth.uid().
 * 3. Anything about the signed-in user (profile, saved posts, own posts, status changes,
 *    sign-in codes): the Route Handlers in app/api. They find the user with
 *    getUserFromRequest() and use supabaseAdmin (lib/supabase/server.ts) with queries
 *    limited to that user. The browser calls them with authFetch().
 * 4. Photos: the browser uploads to Storage through `supabase`. Storage policies limit
 *    the paths and the file types.
 */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Supabase environment variables are missing. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  );
}

const supabaseRestUrl = `${supabaseUrl}/rest/v1`;
const SUPABASE_ANON_KEY: string = supabaseAnonKey;

// The browser client: keeps the user's session and is used for auth, RPCs and Storage
export const supabase = createClient(supabaseUrl, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

type QueryParams = Record<string, string | string[] | undefined>;

function normalizeHeaders(headers?: HeadersInit): Record<string, string> {
  if (!headers) return {};
  if (headers instanceof Headers) return Object.fromEntries(headers.entries());
  if (Array.isArray(headers)) return Object.fromEntries(headers);
  return headers as Record<string, string>;
}

export async function supabaseFetch<T>(
  path: string,
  params: QueryParams = {},
  init?: RequestInit,
): Promise<T> {
  const url = new URL(`${supabaseRestUrl}/${path}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === "") return;
    if (Array.isArray(value)) {
      value.forEach((v) => {
        if (v !== undefined && v !== "") url.searchParams.append(key, v);
      });
    } else {
      url.searchParams.append(key, value);
    }
  });

  const initHeaders = normalizeHeaders(init?.headers);

  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    ...(initHeaders ?? {}),
  };

  const response = await fetch(url.toString(), {
    ...init,
    headers,
    cache: init?.cache ?? "no-store",
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `Supabase request to "${path}" failed (${response.status}): ${message}`,
    );
  }

  return response.json() as Promise<T>;
}
