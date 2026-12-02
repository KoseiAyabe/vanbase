"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import PrimaryTabs from "@/components/PrimaryTabs";
import { authFetch } from "@/lib/auth/authFetch";
import { normalizeUsername } from "@/lib/auth/username";
import { useAuth } from "@/lib/auth/AuthContext";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

const ProfilePage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isChecking } = useAuthGuard({ requireProfile: false });
  const { profile, refreshProfile } = useAuth();
  // null until edited, so the field follows the profile once it has loaded
  const [usernameInput, setUsername] = useState<string | null>(null);
  const username = usernameInput ?? profile?.username ?? "";
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const nextDestination = getSafeRedirectPath(searchParams?.get("next"));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const { value, error: validationError } = normalizeUsername(username);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    try {
      const response = await authFetch("/api/profile/upsert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: value }),
      });
      // Signed out: useAuthGuard sends the user to the login page
      if (!response) return;

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload?.message || "保存に失敗しました。");
        return;
      }

      setNotice("プロフィールを保存しました。");
      await refreshProfile();
      router.push(nextDestination);
    } catch {
      setError("保存に失敗しました。");
    } finally {
      setIsSaving(false);
    }
  };

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
        読み込み中...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-gray-900">
      <div className="sticky top-0 z-40 shadow-sm">
        <Header />
        <PrimaryTabs />
      </div>
      <main className="mx-auto flex max-w-screen-sm flex-col gap-6 px-6 py-16">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h1 className="text-lg font-semibold text-gray-900">
            プロフィール設定
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            投稿する前にユーザ名を設定してください。
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              ユーザ名
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-[#F90115] focus:outline-none"
                placeholder="2〜20文字"
              />
            </label>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-full bg-[#F90115] py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d80012] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "保存中..." : "保存する"}
            </button>
          </form>

          {notice ? (
            <p className="mt-4 text-sm text-green-600">{notice}</p>
          ) : null}
          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
