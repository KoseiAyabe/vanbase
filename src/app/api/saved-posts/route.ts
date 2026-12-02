import { NextRequest, NextResponse } from "next/server";
import { MY_LIST_PAGE_SIZE } from "@/config/posts";
import { supabaseAdmin } from "@/lib/supabase/server";

function getAccessToken(request: Request) {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) return null;
  return token;
}

export async function GET(request: NextRequest) {
  const accessToken = getAccessToken(request);
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const userId = authData.user.id;
  const { searchParams } = request.nextUrl;
  const cursorCreatedAt = searchParams.get("cursor_created_at");
  const cursorId = searchParams.get("cursor_id");

  // Fetch saved post IDs for this user
  let savedQuery = supabaseAdmin
    .from("saved_posts")
    .select("post_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .order("post_id", { ascending: false })
    .limit(MY_LIST_PAGE_SIZE);

  if (cursorCreatedAt && cursorId) {
    savedQuery = savedQuery.or(
      `created_at.lt.${cursorCreatedAt},and(created_at.eq.${cursorCreatedAt},post_id.lt.${cursorId})`,
    );
  }

  const { data: savedRows, error: savedError } = await savedQuery;

  if (savedError) {
    return NextResponse.json({ message: savedError.message }, { status: 500 });
  }

  if (!savedRows || savedRows.length === 0) {
    return NextResponse.json({ posts: [], nextCursor: null });
  }

  const postIds = savedRows.map((r) => r.post_id);

  // Fetch the actual posts, filtering for visible ones
  const { data: posts, error: postsError } = await supabaseAdmin
    .from("posts_feed")
    .select(
      "id, category, slug, title, status, area, money, description, updated_at, created_at, work_hours, subtitle, post_images(path, sort_order)",
    )
    .in("id", postIds)
    .eq("status", "open")
    .eq("is_hidden", false)
    .gt("expires_at", new Date().toISOString());

  if (postsError) {
    return NextResponse.json({ message: postsError.message }, { status: 500 });
  }

  // Preserve the saved order
  const postMap = new Map((posts ?? []).map((p) => [p.id, p]));
  const orderedPosts = savedRows
    .filter((r) => postMap.has(r.post_id))
    .map((r) => postMap.get(r.post_id)!);

  const nextCursor =
    savedRows.length === MY_LIST_PAGE_SIZE
      ? {
          created_at: savedRows[savedRows.length - 1].created_at,
          id: savedRows[savedRows.length - 1].post_id,
        }
      : null;

  return NextResponse.json({ posts: orderedPosts, nextCursor });
}

export async function POST(request: NextRequest) {
  const accessToken = getAccessToken(request);
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const userId = authData.user.id;
  const body = await request.json();
  const postId = body.postId;

  if (!postId || typeof postId !== "string") {
    return NextResponse.json(
      { message: "postId is required" },
      { status: 400 },
    );
  }

  const { error } = await supabaseAdmin
    .from("saved_posts")
    .upsert(
      { user_id: userId, post_id: postId },
      { onConflict: "user_id,post_id" },
    );

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({ saved: true });
}
