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

// A PostgREST request with the anon key; array values repeat the parameter (money=gte.1&money=lte.9)
async function postgrest(
  path: string,
  params: QueryParams,
  init: { method?: "GET" | "HEAD"; headers?: Record<string, string> } = {},
): Promise<Response> {
  const url = new URL(`${supabaseRestUrl}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined && item !== "") url.searchParams.append(key, item);
    }
  }

  const response = await fetch(url, {
    method: init.method ?? "GET",
    headers: { apikey: SUPABASE_ANON_KEY, ...init.headers },
    cache: "no-store",
  });

  if (!response.ok) {
    const message = init.method === "HEAD" ? "" : await response.text();
    throw new Error(
      `Supabase request to "${path}" failed (${response.status}): ${message}`,
    );
  }
  return response;
}

/** Rows from a table or view, filtered by PostgREST query parameters */
export async function supabaseFetch<T>(
  path: string,
  params: QueryParams = {},
): Promise<T> {
  const response = await postgrest(path, params);
  return response.json() as Promise<T>;
}

/** The number of rows that match the parameters, without fetching them */
export async function supabaseCount(
  path: string,
  params: QueryParams = {},
): Promise<number> {
  const response = await postgrest(path, params, {
    method: "HEAD",
    headers: { Prefer: "count=exact" },
  });
  // Content-Range looks like "0-19/27" (or "*/0" when nothing matches)
  const total = Number(response.headers.get("content-range")?.split("/")[1]);
  if (!Number.isFinite(total)) throw new Error(`No count for "${path}"`);
  return total;
}
