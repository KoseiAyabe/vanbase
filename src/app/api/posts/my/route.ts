import { NextRequest, NextResponse } from "next/server";
import {
  MY_LIST_PAGE_SIZE,
  POST_STATUSES,
  PUBLIC_POST_STATUSES,
} from "@/config/posts";
import { supabaseAdmin } from "@/lib/supabase/server";

// "public" is the My Posts tab that shows open and closed posts together
const STATUS_FILTERS: readonly string[] = ["public", ...POST_STATUSES];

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

  const status = searchParams.get("status") ?? "open";
  if (!STATUS_FILTERS.includes(status)) {
    return NextResponse.json(
      { message: "Invalid status parameter" },
      { status: 400 },
    );
  }

  const cursorUpdatedAt = searchParams.get("cursor_updated_at");
  const cursorId = searchParams.get("cursor_id");

  let query = supabaseAdmin
    .from("posts_feed")
    .select(
      "id, category, slug, title, status, area, money, description, updated_at, created_at, work_hours, subtitle, post_images(path, sort_order)",
    )
    .eq("created_by", userId)
    .order("updated_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(MY_LIST_PAGE_SIZE);

  if (status === "public") {
    query = query.in("status", PUBLIC_POST_STATUSES);
  } else {
    query = query.eq("status", status);
  }

  if (cursorUpdatedAt && cursorId) {
    query = query.or(
      `updated_at.lt.${cursorUpdatedAt},and(updated_at.eq.${cursorUpdatedAt},id.lt.${cursorId})`,
    );
  }

  const { data: posts, error } = await query;

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  const nextCursor =
    posts && posts.length === MY_LIST_PAGE_SIZE
      ? {
          updated_at: posts[posts.length - 1].updated_at,
          id: posts[posts.length - 1].id,
        }
      : null;

  return NextResponse.json({ posts: posts ?? [], nextCursor });
}
