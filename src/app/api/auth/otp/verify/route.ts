import { NextResponse } from "next/server";
import { EMAIL_PATTERN } from "@/config/auth";
import { jsonError, readJsonBody, serverError } from "@/lib/apiRoute";
import {
  clearOtpLock,
  getOtpLockState,
  recordOtpFailure,
} from "@/lib/auth/otpLock";
import { createSupabaseAdmin, supabaseAdmin } from "@/lib/supabase/server";

// Checks the one-time code and returns a session; repeated failures lock the address
export async function POST(request: Request) {
  const body = await readJsonBody(request);
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const token = typeof body.token === "string" ? body.token.trim() : "";

  if (!EMAIL_PATTERN.test(email)) {
    return jsonError("正しいメールアドレスを入力してください。", 400);
  }
  if (!/^\d{8}$/.test(token)) {
    return jsonError("8桁の認証コードを入力してください。", 400);
  }

  try {
    const lockState = await getOtpLockState(email);
    if (lockState.isLocked && lockState.lockedUntil) {
      return NextResponse.json(
        {
          message: "このメールアドレスはロック中です。",
          lockedUntil: lockState.lockedUntil,
        },
        { status: 423 },
      );
    }

    // verifyOtp switches the client's own session to the user, so a throwaway client
    // is used to keep the shared supabaseAdmin acting as the service role
    const authClient = createSupabaseAdmin();
    const { data, error } = await authClient.auth.verifyOtp({
      email,
      token,
      type: "email",
    });

    if (error) {
      const failure = await recordOtpFailure(email);
      const record = Array.isArray(failure) ? failure[0] : failure;
      if (record?.locked_until) {
        return NextResponse.json(
          {
            message: "失敗回数が多いためロックされました。",
            lockedUntil: record.locked_until,
          },
          { status: 423 },
        );
      }
      return jsonError(
        "認証コードが正しくないか、有効期限が切れています。",
        400,
      );
    }

    await clearOtpLock(email);

    const userId = data.user?.id ?? data.session?.user.id;
    if (!data.session || !userId) {
      return serverError(
        "Failed to verify the one-time code",
        new Error("verifyOtp returned no session"),
      );
    }

    // Every account has a profile row; the username is chosen on the profile setup page
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert(
        { id: userId, updated_at: new Date().toISOString() },
        { onConflict: "id" },
      );
    if (profileError) {
      return serverError("Failed to create the profile", profileError);
    }

    return NextResponse.json({ session: data.session });
  } catch (error) {
    return serverError("Failed to verify the one-time code", error);
  }
}
