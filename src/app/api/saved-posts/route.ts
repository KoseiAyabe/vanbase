import { NextRequest, NextResponse } from "next/server";
import { MY_LIST_PAGE_SIZE, PUBLIC_POST_STATUSES } from "@/config/posts";
import {
  getUserFromRequest,
  isTimestamp,
  isUuid,
  jsonError,
  readJsonBody,
  serverError,
  unauthorized,
} from "@/lib/apiRoute";
import { supabaseAdmin } from "@/lib/supabase/server";

// The signed-in user's saved posts, newest save first, MY_LIST_PAGE_SIZE at a time
export async function GET(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const { searchParams } = request.nextUrl;
  const cursorCreatedAt = searchParams.get("cursor_created_at");
  const cursorId = searchParams.get("cursor_id");
  const hasCursor = cursorCreatedAt !== null || cursorId !== null;
  if (hasCursor && !(isTimestamp(cursorCreatedAt) && isUuid(cursorId))) {
    return jsonError("ページの指定が正しくありません。", 400);
  }

  let savedQuery = supabaseAdmin
    .from("saved_posts")
    .select("post_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .order("post_id", { ascending: false })
    .limit(MY_LIST_PAGE_SIZE);

  if (hasCursor) {
    savedQuery = savedQuery.or(
      `created_at.lt.${cursorCreatedAt},and(created_at.eq.${cursorCreatedAt},post_id.lt.${cursorId})`,
    );
  }

  const { data: savedRows, error: savedError } = await savedQuery;
  if (savedError) return serverError("Failed to load saved posts", savedError);

  if (savedRows.length === 0) {
    return NextResponse.json({ posts: [], nextCursor: null });
  }

  // Posts that are still public; closed ones stay so the user sees they are taken
  const { data: posts, error: postsError } = await supabaseAdmin
    .from("posts_feed")
    .select(
      "id, category, slug, title, status, area, money, description, updated_at, created_at, work_hours, subtitle, post_images(path, sort_order)",
    )
    .in(
      "id",
      savedRows.map((row) => row.post_id),
    )
    .in("status", PUBLIC_POST_STATUSES)
    .eq("is_hidden", false)
    .gt("expires_at", new Date().toISOString());

  if (postsError) return serverError("Failed to load saved posts", postsError);

  // Keep the order in which the posts were saved
  const postsById = new Map(posts.map((post) => [post.id, post]));
  const orderedPosts = savedRows.flatMap((row) => {
    const post = postsById.get(row.post_id);
    return post ? [post] : [];
  });

  const lastRow = savedRows[savedRows.length - 1];
  const nextCursor =
    savedRows.length === MY_LIST_PAGE_SIZE
      ? { created_at: lastRow.created_at, id: lastRow.post_id }
      : null;

  return NextResponse.json({ posts: orderedPosts, nextCursor });
}

// Saves a post for the signed-in user (saving twice is fine)
export async function POST(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const { postId } = await readJsonBody(request);
  if (!isUuid(postId)) return jsonError("投稿の指定が正しくありません。", 400);

  const { error } = await supabaseAdmin
    .from("saved_posts")
    .upsert(
      { user_id: user.id, post_id: postId },
      { onConflict: "user_id,post_id" },
    );

  if (error) return serverError("Failed to save the post", error);

  return NextResponse.json({ saved: true });
}
