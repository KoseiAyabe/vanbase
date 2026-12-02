import { NextResponse } from "next/server";
import { getUserFromRequest, serverError, unauthorized } from "@/lib/apiRoute";
import { supabaseAdmin } from "@/lib/supabase/server";

// The signed-in user's profile; { profile: null } before the first profile is saved
export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("id, username, avatar_url, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error) return serverError("Failed to load the profile", error);

  return NextResponse.json({ profile });
}
