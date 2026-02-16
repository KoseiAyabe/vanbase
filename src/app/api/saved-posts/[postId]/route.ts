import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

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
    return NextResponse.json({ saved: false });
  }

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.getUser(accessToken);
  if (authError || !authData.user) {
    return NextResponse.json({ saved: false });
  }

  const { postId } = await params;

  const { data } = await supabaseAdmin
    .from("saved_posts")
    .select("post_id")
    .eq("user_id", authData.user.id)
    .eq("post_id", postId)
    .maybeSingle();

  return NextResponse.json({ saved: !!data });
}

export async function DELETE(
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

  const { error } = await supabaseAdmin
    .from("saved_posts")
    .delete()
    .eq("user_id", authData.user.id)
    .eq("post_id", postId);

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({ saved: false });
}
