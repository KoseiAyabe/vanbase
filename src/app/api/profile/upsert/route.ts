import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { normalizeUsername } from "@/lib/auth/username";

function getAccessToken(request: Request) {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) return null;
  return token;
}

export async function POST(request: Request) {
  const accessToken = getAccessToken(request);
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin.auth.getUser(accessToken);
  if (error || !data.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const rawUsername = typeof body.username === "string" ? body.username : "";
  const { value: username, error: validationError } =
    normalizeUsername(rawUsername);

  if (validationError) {
    return NextResponse.json(
      { message: validationError },
      { status: 400 },
    );
  }

  const upsertPayload: Record<string, string> = {
    id: data.user.id,
    username,
    updated_at: new Date().toISOString(),
  };

  if (typeof body.avatar_url === "string") {
    upsertPayload.avatar_url = body.avatar_url;
  }

  const { error: upsertError } = await supabaseAdmin
    .from("profiles")
    .upsert(upsertPayload, { onConflict: "id" });

  if (upsertError) {
    return NextResponse.json(
      { message: upsertError.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}