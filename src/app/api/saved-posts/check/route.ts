import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

function getAccessToken(request: Request) {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) return null;
  return token;
}

export async function POST(request: NextRequest) {
  const accessToken = getAccessToken(request);
  if (!accessToken) {
    return NextResponse.json({ savedPostIds: [] });
  }

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return NextResponse.json({ savedPostIds: [] });
  }

  const body = await request.json();
  const postIds: string[] = body.postIds;

  if (!Array.isArray(postIds)) {
    return NextResponse.json(
      { message: "postIds must be an array" },
      { status: 400 },
    );
  }

  const { data, error } = await supabaseAdmin
    .from("saved_posts")
    .select("post_id")
    .eq("user_id", authData.user.id)
    .in("post_id", postIds);

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  const savedPostIds = (data ?? []).map((r) => r.post_id);
  return NextResponse.json({ savedPostIds });
}
