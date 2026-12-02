import { NextResponse } from "next/server";
import {
  getUserFromRequest,
  jsonError,
  readJsonBody,
  serverError,
  unauthorized,
} from "@/lib/apiRoute";
import { normalizeUsername } from "@/lib/auth/username";
import { supabaseAdmin } from "@/lib/supabase/server";

// Avatars are uploaded to avatars/<user id>.<ext> by the browser (see lib/avatarUpload.ts)
function isOwnAvatarPath(path: string, userId: string): boolean {
  return new RegExp(`^avatars/${userId}\\.(jpg|png|webp)$`).test(path);
}

// Saves the username and, when given, the path of a newly uploaded avatar
export async function POST(request: Request) {
  const user = await getUserFromRequest(request);
  if (!user) return unauthorized();

  const body = await readJsonBody(request);
  const { value: username, error: validationError } = normalizeUsername(
    typeof body.username === "string" ? body.username : "",
  );
  if (validationError) return jsonError(validationError, 400);

  const changes: Record<string, string> = {
    id: user.id,
    username,
    updated_at: new Date().toISOString(),
  };

  if (body.avatar_url !== undefined) {
    if (
      typeof body.avatar_url !== "string" ||
      !isOwnAvatarPath(body.avatar_url, user.id)
    ) {
      return jsonError("プロフィール画像の指定が正しくありません。", 400);
    }
    changes.avatar_url = body.avatar_url;
  }

  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .upsert(changes, { onConflict: "id" })
    .select("id, username, avatar_url, created_at, updated_at")
    .single();

  if (error) return serverError("Failed to save the profile", error);

  return NextResponse.json({ profile });
}
