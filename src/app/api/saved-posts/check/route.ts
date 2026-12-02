import { NextRequest, NextResponse } from "next/server";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import {
  getUserFromRequest,
  isUuid,
  jsonError,
  readJsonBody,
  serverError,
  unauthorized,
} from "@/lib/apiRoute";
import { supabaseAdmin } from "@/lib/supabase/server";

// Cards that mount together are checked in one request; this leaves room for several pages
const MAX_POST_IDS = LISTING_PAGE_SIZE * 5;

// Which of the given posts the signed-in user has saved
export async function POST(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const { postIds } = await readJsonBody(request);
  if (
    !Array.isArray(postIds) ||
    postIds.length > MAX_POST_IDS ||
    !postIds.every(isUuid)
  ) {
    return jsonError("投稿の指定が正しくありません。", 400);
  }

  const { data, error } = await supabaseAdmin
    .from("saved_posts")
    .select("post_id")
    .eq("user_id", user.id)
    .in("post_id", postIds);

  if (error) return serverError("Failed to check saved posts", error);

  return NextResponse.json({ savedPostIds: data.map((row) => row.post_id) });
}
