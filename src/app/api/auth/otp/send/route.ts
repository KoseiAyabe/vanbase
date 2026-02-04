import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getOtpLockState } from "@/lib/auth/otpLock";
import { OTP_EXPIRES_MINUTES } from "@/config/auth";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim() : "";

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "正しいメールアドレスを入力してください。" },
        { status: 400 },
      );
    }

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
      options: {
        shouldCreateUser: true,
      },
    });

    if (error) {
      return NextResponse.json(
        { message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json({ ok: true, expiresInMinutes: OTP_EXPIRES_MINUTES });
  } catch (error) {
    console.error("OTP Send Error:", error);
    return NextResponse.json(
      { 
        message: "サーバーエラーが発生しました。",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}