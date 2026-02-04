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

export const supabase = createClient(supabaseRestUrl, SUPABASE_ANON_KEY);
export const supabaseAuth = createClient(supabaseUrl, SUPABASE_ANON_KEY);
export const supabaseStorage = createClient(supabaseUrl, SUPABASE_ANON_KEY);


type QueryParams = Record<string, string | undefined>;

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
    if (value !== undefined && value !== "") {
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