import { NextRequest, NextResponse } from "next/server";
import { POST_STATUSES } from "@/config/posts";
import { supabaseAdmin } from "@/lib/supabase/server";

const VALID_STATUSES: readonly string[] = POST_STATUSES;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getAccessToken(request: Request) {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) return null;
  return token;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  const accessToken = getAccessToken(request);
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { postId } = await params;
  const isUuid = UUID_REGEX.test(postId);

  const { data: post, error: fetchError } = await supabaseAdmin
    .from("posts")
    .select(
      "*, post_images(*), rent_details(*), job_details(*), market_details(*)",
    )
    .eq(isUuid ? "id" : "slug", postId)
    .single();

  if (fetchError || !post) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  if (post.created_by !== authData.user.id) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(post);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  const accessToken = getAccessToken(request);
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { postId } = await params;
  const body = await request.json();
  const { status } = body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ message: "Invalid status" }, { status: 400 });
  }

  const userId = authData.user.id;

  const { data: post, error: fetchError } = await supabaseAdmin
    .from("posts")
    .select("id, created_by")
    .eq("id", postId)
    .single();

  if (fetchError || !post) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  if (post.created_by !== userId) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { error: updateError } = await supabaseAdmin
    .from("posts")
    .update({ status })
    .eq("id", postId);

  if (updateError) {
    return NextResponse.json({ message: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
