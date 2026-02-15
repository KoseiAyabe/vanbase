import "server-only";
import { supabaseAdmin } from "@/lib/supabase/server";
import {
  OTP_LOCK_SECONDS,
  OTP_MAX_ATTEMPTS,
} from "@/config/auth";

export type OtpLockState = {
  isLocked: boolean;
  lockedUntil: string | null;
  failedAttempts: number;
};

export async function getOtpLockState(
  email: string,
): Promise<OtpLockState> {
  const { data, error } = await supabaseAdmin
    .from("auth_otp_locks")
    .select("email, failed_attempts, locked_until")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data?.locked_until) {
    return {
      isLocked: false,
      lockedUntil: null,
      failedAttempts: data?.failed_attempts ?? 0,
    };
  }

  const lockedUntilDate = new Date(data.locked_until);
  const now = new Date();

  if (lockedUntilDate <= now) {
    await supabaseAdmin
      .from("auth_otp_locks")
      .update({
        failed_attempts: 0,
        locked_until: null,
        updated_at: now.toISOString(),
      })
      .eq("email", email);

    return {
      isLocked: false,
      lockedUntil: null,
      failedAttempts: 0,
    };
  }

  return {
    isLocked: true,
    lockedUntil: data.locked_until,
    failedAttempts: data.failed_attempts,
  };
}

export async function recordOtpFailure(email: string) {
  const now = new Date();
  const lockUntil = new Date(now.getTime() + OTP_LOCK_SECONDS * 1000);

  // 既存レコードを取得
  const { data: existing } = await supabaseAdmin
    .from("auth_otp_locks")
    .select("failed_attempts")
    .eq("email", email)
    .maybeSingle();

  const newFailedAttempts = (existing?.failed_attempts ?? 0) + 1;
  const shouldLock = newFailedAttempts >= OTP_MAX_ATTEMPTS;

  const { data, error } = await supabaseAdmin
    .from("auth_otp_locks")
    .upsert(
      {
        email,
        failed_attempts: newFailedAttempts,
        locked_until: shouldLock ? lockUntil.toISOString() : null,
        last_attempt_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      { onConflict: "email" }
    )
    .select("failed_attempts, locked_until")
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function clearOtpLock(email: string) {
  const now = new Date().toISOString();
  const { error } = await supabaseAdmin
    .from("auth_otp_locks")
    .upsert(
      {
        email,
        failed_attempts: 0,
        locked_until: null,
        last_attempt_at: now,
        updated_at: now,
      },
      { onConflict: "email" },
    );

  if (error) {
    throw error;
  }
}