import { NextResponse } from "next/server";
import { PUBLIC_POST_STATUSES } from "@/config/posts";
import { getUserFromRequest, serverError, unauthorized } from "@/lib/apiRoute";
import { supabaseAdmin } from "@/lib/supabase/server";

// The numbers on My Page: the user's posts that are not deleted, and the saved posts
// that the Saved list shows (still public)
export async function GET(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const [posts, saved] = await Promise.all([
    supabaseAdmin
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("created_by", user.id)
      .neq("status", "deleted"),
    supabaseAdmin
      .from("saved_posts")
      .select("post_id, posts!inner(id)", { count: "exact", head: true })
      .eq("user_id", user.id)
      .in("posts.status", PUBLIC_POST_STATUSES)
      .eq("posts.is_hidden", false)
      .gt("posts.expires_at", new Date().toISOString()),
  ]);

  if (posts.error) return serverError("Failed to count posts", posts.error);
  if (saved.error)
    return serverError("Failed to count saved posts", saved.error);

  return NextResponse.json({
    posts: posts.count ?? 0,
    saved: saved.count ?? 0,
  });
}
