import { NextResponse } from "next/server";
import { EMAIL_PATTERN, OTP_EXPIRES_MINUTES } from "@/config/auth";
import { jsonError, readJsonBody, serverError } from "@/lib/apiRoute";
import { getOtpLockState } from "@/lib/auth/otpLock";
import { supabaseAdmin } from "@/lib/supabase/server";

// Emails a one-time sign-in code; a new address gets an account on its first sign-in
export async function POST(request: Request) {
  const body = await readJsonBody(request);
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!EMAIL_PATTERN.test(email)) {
    return jsonError("正しいメールアドレスを入力してください。", 400);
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

    const { error } = await supabaseAdmin.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });

    if (error) {
      // Most often Supabase's limit on how soon a code can be sent again
      console.error("Failed to send the one-time code:", error);
      return jsonError(
        "認証コードを送信できませんでした。しばらくしてから再度お試しください。",
        400,
      );
    }

    return NextResponse.json({
      ok: true,
      expiresInMinutes: OTP_EXPIRES_MINUTES,
    });
  } catch (error) {
    return serverError("Failed to send the one-time code", error);
  }
}
