import { NextRequest, NextResponse } from "next/server";
import {
  getUserFromRequest,
  isUuid,
  jsonError,
  serverError,
  unauthorized,
} from "@/lib/apiRoute";
import { supabaseAdmin } from "@/lib/supabase/server";

// Removes a post from the signed-in user's saved posts
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const { postId } = await params;
  if (!isUuid(postId)) return jsonError("投稿の指定が正しくありません。", 400);

  const { error } = await supabaseAdmin
    .from("saved_posts")
    .delete()
    .eq("user_id", user.id)
    .eq("post_id", postId);

  if (error) return serverError("Failed to unsave the post", error);

  return NextResponse.json({ saved: false });
}
