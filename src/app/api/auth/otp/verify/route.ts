import { NextResponse } from "next/server";
import { supabaseAdmin, createSupabaseAdmin } from "@/lib/supabase/server";
import {
  clearOtpLock,
  getOtpLockState,
  recordOtpFailure,
} from "@/lib/auth/otpLock";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const token = typeof body.token === "string" ? body.token.trim() : "";

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "正しいメールアドレスを入力してください。" },
        { status: 400 },
      );
    }

    if (!/^\d{8}$/.test(token)) {
      return NextResponse.json(
        { message: "8桁の認証コードを入力してください。" },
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

    // verifyOtp はクライアントの内部セッションをユーザーに書き換えるため、
    // シングルトンの supabaseAdmin を汚染しないよう使い捨てクライアントを使う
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

      return NextResponse.json(
        { message: error.message },
        { status: 400 },
      );
    }

    await clearOtpLock(email);

    if (!data.session) {
      return NextResponse.json(
        { message: "セッションの取得に失敗しました。" },
        { status: 400 },
      );
    }

    const userId = data.user?.id ?? data.session?.user?.id;
    if (!userId) {
      return NextResponse.json(
        { message: "ユーザー情報の取得に失敗しました。" },
        { status: 500 },
      );
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert(
        {
          id: userId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );

    if (profileError) {
      return NextResponse.json(
        { message: "プロフィールの作成に失敗しました。" },
        { status: 500 },
      );
    }
    
    return NextResponse.json({ session: data.session });
  } catch (error) {
    console.error("OTP Verify Error:", error);
    return NextResponse.json(
      { 
        message: "サーバーエラーが発生しました。",
        error: error instanceof Error ? error.message : JSON.stringify(error),
      },
      { status: 500 },
    );
  }
}