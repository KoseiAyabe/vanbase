const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Supabase environment variables are missing. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  );
}

const supabaseRestUrl = `${supabaseUrl}/rest/v1`;
const supabaseHeaders = {
  apikey: supabaseAnonKey,
  Authorization: `Bearer ${supabaseAnonKey}`,
};

type QueryParams = Record<string, string | undefined>;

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

  const response = await fetch(url.toString(), {
    ...init,
    headers: {
      ...supabaseHeaders,
      ...(init?.headers ?? {}),
    },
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