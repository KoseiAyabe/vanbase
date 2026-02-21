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

// 1つのクライアントインスタンスを作成し、全ての操作で共有
const supabaseClient = createClient(supabaseUrl, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// 後方互換性のため、同じクライアントを3つの名前でエクスポート
export const supabase = supabaseClient;
export const supabaseAuth = supabaseClient;
export const supabaseStorage = supabaseClient;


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