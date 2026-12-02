import { NextRequest, NextResponse } from "next/server";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import { supabaseAdmin } from "@/lib/supabase/server";

// Cards that mount together are checked in one request; this leaves room for several pages
const MAX_POST_IDS = LISTING_PAGE_SIZE * 5;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  const body = await request.json().catch(() => null);
  const postIds: unknown = body?.postIds;

  // One request covers the cards of one page or one infinite scroll batch
  if (
    !Array.isArray(postIds) ||
    postIds.length > MAX_POST_IDS ||
    !postIds.every((id) => typeof id === "string" && UUID_PATTERN.test(id))
  ) {
    return NextResponse.json(
      { message: `postIds must be up to ${MAX_POST_IDS} post IDs` },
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
