import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

function getAccessToken(request: Request) {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) return null;
  return token;
}

export async function GET(request: Request) {
  const accessToken = getAccessToken(request);
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin.auth.getUser(accessToken);
  if (error || !data.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("id, username, avatar_url, created_at, updated_at")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json(
      { message: profileError.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ profile });
}
