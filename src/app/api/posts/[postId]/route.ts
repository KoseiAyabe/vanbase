import { NextRequest, NextResponse } from "next/server";
import { POST_STATUSES } from "@/config/posts";
import {
  getUserFromRequest,
  isUuid,
  jsonError,
  readJsonBody,
  serverError,
  unauthorized,
} from "@/lib/apiRoute";
import { supabaseAdmin } from "@/lib/supabase/server";

type Params = { params: Promise<{ postId: string }> };

const VALID_STATUSES: readonly unknown[] = POST_STATUSES;

// Responses for a post that is missing or belongs to someone else
function notFound() {
  return jsonError("投稿が見つかりません。", 404);
}
function forbidden() {
  return jsonError("この投稿を変更する権限がありません。", 403);
}

// A post of the signed-in user with all its details, for the edit pages.
// postId may be the id or the slug.
export async function GET(request: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const { postId } = await params;

  const { data: post, error } = await supabaseAdmin
    .from("posts")
    .select(
      "*, post_images(*), rent_details(*), job_details(*), market_details(*)",
    )
    .eq(isUuid(postId) ? "id" : "slug", postId)
    .maybeSingle();

  if (error) return serverError("Failed to load the post", error);
  if (!post) return notFound();
  if (post.created_by !== user.id) return forbidden();

  return NextResponse.json(post);
}

// Changes the status of the signed-in user's post (close, unpublish, delete, reopen)
export async function PATCH(request: NextRequest, { params }: Params) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const { postId } = await params;
  if (!isUuid(postId)) return notFound();

  const { status } = await readJsonBody(request);
  if (!VALID_STATUSES.includes(status)) {
    return jsonError("ステータスの指定が正しくありません。", 400);
  }

  const { data: post, error: fetchError } = await supabaseAdmin
    .from("posts")
    .select("created_by")
    .eq("id", postId)
    .maybeSingle();

  if (fetchError) return serverError("Failed to load the post", fetchError);
  if (!post) return notFound();
  if (post.created_by !== user.id) return forbidden();

  const { error } = await supabaseAdmin
    .from("posts")
    .update({ status })
    .eq("id", postId)
    .eq("created_by", user.id);

  if (error) return serverError("Failed to change the post status", error);

  return NextResponse.json({ status });
}
