"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import { supabaseAuth } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthContext";
import { getSafeRedirectPath } from "@/lib/auth/redirect";
import {
  OTP_EXPIRES_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS,
} from "@/config/auth";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatRemaining = (seconds: number) => {
  if (seconds <= 0) return "0秒";
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) {
    return `${minutes}分`;
  }
  const hours = Math.ceil(minutes / 60);
  return `${hours}時間`;
};

const LoginPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [error, setError] = useState<string | null>(() =>
    searchParams?.get("notice") === "login_required"
      ? "投稿するにはログインが必要です。"
      : null,
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  const [lockedUntil, setLockedUntil] = useState<string | null>(null);
  // Current time for the countdowns; updated by the timer below and when a countdown starts
  const [now, setNow] = useState(0);

  const nextDestination = getSafeRedirectPath(searchParams?.get("next"));

  const redirectAfterLogin = useCallback(
    async (accessToken: string) => {
      const response = await fetch("/api/profile/me", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError("ログイン情報の取得に失敗しました。");
          return;
        }
        router.replace(
          `/mypage/profile?next=${encodeURIComponent(nextDestination)}`,
        );
        return;
      }

      const payload = await response.json();
      const profile = payload?.profile ?? null;

      if (!profile?.username) {
        router.replace(
          `/mypage/profile?next=${encodeURIComponent(nextDestination)}`,
        );
        return;
      }

      setProfile(profile);
      router.replace(nextDestination);
    },
    [nextDestination, router, setProfile],
  );

  useEffect(() => {
    let isMounted = true;
    supabaseAuth.auth.getSession().then(({ data }) => {
      if (isMounted && data.session) {
        redirectAfterLogin(data.session.access_token);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [redirectAfterLogin]);

  const lockedUntilMs = lockedUntil ? new Date(lockedUntil).getTime() : null;

  // Tick once per second until both the resend cooldown and the lock have expired
  useEffect(() => {
    const endsAt = Math.max(cooldownUntil ?? 0, lockedUntilMs ?? 0);
    if (endsAt === 0) return;
    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownUntil, lockedUntilMs]);

  const cooldownRemaining = cooldownUntil
    ? Math.max(0, Math.ceil((cooldownUntil - now) / 1000))
    : 0;
  const lockRemaining = lockedUntilMs
    ? Math.max(0, Math.ceil((lockedUntilMs - now) / 1000))
    : 0;

  const handleSend = async () => {
    setError(null);
    setNotice(null);

    if (!emailRegex.test(email)) {
      setError("正しいメールアドレスを入力してください。");
      return;
    }

    if (lockRemaining > 0) {
      setError(
        `このメールアドレスはロック中です。${formatRemaining(
          lockRemaining,
        )}後に再試行してください。`,
      );
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      let payload;
      try {
        payload = await response.json();
      } catch {
        setError("サーバーエラーが発生しました。");
        return;
      }

      if (!response.ok) {
        if (payload?.lockedUntil) {
          setLockedUntil(payload.lockedUntil);
          setNow(Date.now());
        }
        setError(payload?.message || "コード送信に失敗しました。");
        return;
      }

      const sentAt = Date.now();
      setStep("otp");
      setCooldownUntil(sentAt + OTP_RESEND_COOLDOWN_SECONDS * 1000);
      setNow(sentAt);
      setNotice(`認証コードを送信しました（有効期限${OTP_EXPIRES_MINUTES}分）。`);
    } catch {
      setError("ネットワークエラーが発生しました。");
    } finally {
      setIsSending(false);
    }
  };

  const handleVerify = async () => {
    setError(null);
    setNotice(null);

    if (!emailRegex.test(email)) {
      setError("正しいメールアドレスを入力してください。");
      return;
    }

    if (!/^\d{8}$/.test(otp)) {
      setError("8桁の認証コードを入力してください。");
      return;
    }

    if (lockRemaining > 0) {
      setError(
        `このメールアドレスはロック中です。${formatRemaining(
          lockRemaining,
        )}後に再試行してください。`,
      );
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token: otp }),
      });

      let payload;
      try {
        payload = await response.json();
      } catch {
        setError("サーバーエラーが発生しました。");
        return;
      }

      if (!response.ok) {
        if (payload?.lockedUntil) {
          setLockedUntil(payload.lockedUntil);
          setNow(Date.now());
        }
        setError(payload?.message || "認証に失敗しました。");
        return;
      }

      if (!payload?.session) {
        setError("セッションの取得に失敗しました。");
        return;
      }

      const { access_token, refresh_token } = payload.session;
      await supabaseAuth.auth.setSession({
        access_token,
        refresh_token,
      });

      await redirectAfterLogin(access_token);
    } catch {
      setError("ネットワークエラーが発生しました。");
    } finally {
      setIsVerifying(false);
    }
  };

  const isResendDisabled = isSending || cooldownRemaining > 0;

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <main className="mx-auto flex max-w-screen-sm flex-col gap-6 px-6 py-16">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h1 className="text-lg font-semibold text-gray-900">ログイン</h1>
          <p className="mt-2 text-sm text-gray-500">
            メールアドレスに送信される8桁の認証コードでログインします。
          </p>

          <div className="mt-6 space-y-4">
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              メールアドレス
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value.trim())}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-[#F90115] focus:outline-none"
                placeholder="you@example.com"
              />
            </label>

            {step === "email" ? (
              <button
                type="button"
                onClick={handleSend}
                disabled={isSending}
                className="w-full rounded-full bg-[#F90115] py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d80012] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSending ? "送信中..." : "コードを送信"}
              </button>
            ) : (
              <>
                <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
                  認証コード（8桁）
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, ""))
                    }
                    maxLength={8}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-[#F90115] focus:outline-none"
                    placeholder="12345678"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={isVerifying}
                  className="w-full rounded-full bg-[#F90115] py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d80012] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isVerifying ? "確認中..." : "確認してログイン"}
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={isResendDisabled}
                  className="w-full rounded-full border border-gray-200 py-2 text-sm font-semibold text-gray-700 transition hover:border-gray-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {cooldownRemaining > 0
                    ? `再送まで${cooldownRemaining}秒`
                    : "コードを再送"}
                </button>
              </>
            )}
          </div>

          {notice ? (
            <p className="mt-4 text-sm text-green-600">{notice}</p>
          ) : null}
          {error ? (
            <p className="mt-4 text-sm text-red-600">{error}</p>
          ) : null}
          {lockRemaining > 0 ? (
            <p className="mt-2 text-xs text-red-500">
              ロック中です。{formatRemaining(lockRemaining)}
              後に再試行してください。
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
};

export default LoginPage;