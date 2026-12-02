import { NextRequest, NextResponse } from "next/server";
import {
  MY_LIST_PAGE_SIZE,
  POST_STATUSES,
  PUBLIC_POST_STATUSES,
} from "@/config/posts";
import {
  getUserFromRequest,
  isTimestamp,
  isUuid,
  jsonError,
  serverError,
  unauthorized,
} from "@/lib/apiRoute";
import { supabaseAdmin } from "@/lib/supabase/server";

// "public" is the My Posts tab that shows open and closed posts together
const STATUS_FILTERS: readonly string[] = ["public", ...POST_STATUSES];

// The signed-in user's posts with one status, last updated first, MY_LIST_PAGE_SIZE at a time
export async function GET(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const { searchParams } = request.nextUrl;
  const status = searchParams.get("status") ?? "open";
  if (!STATUS_FILTERS.includes(status)) {
    return jsonError("ステータスの指定が正しくありません。", 400);
  }

  const cursorUpdatedAt = searchParams.get("cursor_updated_at");
  const cursorId = searchParams.get("cursor_id");
  const hasCursor = cursorUpdatedAt !== null || cursorId !== null;
  if (hasCursor && !(isTimestamp(cursorUpdatedAt) && isUuid(cursorId))) {
    return jsonError("ページの指定が正しくありません。", 400);
  }

  let query = supabaseAdmin
    .from("posts_feed")
    .select(
      "id, category, slug, title, status, area, money, description, updated_at, created_at, work_hours, subtitle, post_images(path, sort_order)",
    )
    .eq("created_by", user.id)
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(MY_LIST_PAGE_SIZE);

  query =
    status === "public"
      ? query.in("status", PUBLIC_POST_STATUSES)
      : query.eq("status", status);

  if (hasCursor) {
    query = query.or(
      `updated_at.lt.${cursorUpdatedAt},and(updated_at.eq.${cursorUpdatedAt},id.lt.${cursorId})`,
    );
  }

  const { data: posts, error } = await query;
  if (error) return serverError("Failed to load my posts", error);

  const lastPost = posts[posts.length - 1];
  const nextCursor =
    posts.length === MY_LIST_PAGE_SIZE
      ? { updated_at: lastPost.updated_at, id: lastPost.id }
      : null;

  return NextResponse.json({ posts, nextCursor });
}
