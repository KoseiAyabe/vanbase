import "server-only";
import { supabaseAdmin } from "@/lib/supabase/server";
import {
  OTP_LOCK_SECONDS,
  OTP_MAX_ATTEMPTS,
} from "@/config/auth";

type OtpLockRecord = {
  email: string;
  failed_attempts: number;
  locked_until: string | null;
};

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

  const record = data as OtpLockRecord | null;

  if (!record?.locked_until) {
    return {
      isLocked: false,
      lockedUntil: null,
      failedAttempts: record?.failed_attempts ?? 0,
    };
  }

  const lockedUntilDate = new Date(record.locked_until);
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
    lockedUntil: record.locked_until,
    failedAttempts: record.failed_attempts,
  };
}

export async function recordOtpFailure(email: string) {
  const { data, error } = await supabaseAdmin.rpc(
    "handle_otp_failure",
    {
      p_email: email,
      p_max_attempts: OTP_MAX_ATTEMPTS,
      p_lock_seconds: OTP_LOCK_SECONDS,
    },
  );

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