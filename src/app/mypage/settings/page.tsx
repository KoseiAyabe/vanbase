"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CircleUserRound } from "lucide-react";
import Image from "next/image";
import { authFetch } from "@/lib/auth/authFetch";
import { normalizeUsername } from "@/lib/auth/username";
import { useAuth } from "@/lib/auth/AuthContext";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { uploadAvatar } from "@/lib/avatarUpload";
import { getAvatarUrl } from "@/lib/avatarImage";
import ImageCropModal from "@/components/ImageCropModal";
import MyPageSubpage from "@/components/MyPageSubpage";
import PageLoading from "@/components/PageLoading";
import { AVATAR_IMAGE_TYPES, AVATAR_MAX_SIDE } from "@/config/storage";

const SettingsPage = () => {
  const { isChecking } = useAuthGuard({ requireProfile: false });
  const { user, profile, refreshProfile } = useAuth();
  // null until edited, so the field follows the profile once it has loaded
  const [usernameInput, setUsername] = useState<string | null>(null);
  const username = usernameInput ?? profile?.username ?? "";
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  // Build current avatar URL from profile
  const currentAvatarUrl = profile?.avatar_url
    ? getAvatarUrl(profile.avatar_url, profile.updated_at)
    : null;

  // Cleanup blob URL on unmount or when preview changes
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Open crop modal instead of setting preview directly
    setCropSrc(URL.createObjectURL(file));
    setError(null);
    setNotice(null);

    // Reset input so the same file can be re-selected
    event.target.value = "";
  };

  const handleCropConfirm = (croppedFile: File) => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(croppedFile);
    setPreviewUrl(URL.createObjectURL(croppedFile));
  };

  const handleCropCancel = () => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  };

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
      // Signed out: useAuthGuard sends the user to the login page
      if (!user) return;

      let avatarPath: string | undefined;
      if (selectedFile) {
        avatarPath = await uploadAvatar(selectedFile, user.id);
      }

      const payload: Record<string, string> = { username: value };
      if (avatarPath) {
        payload.avatar_url = avatarPath;
      }

      const response = await authFetch("/api/profile/upsert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response) return;

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result?.message || "保存に失敗しました。");
        return;
      }

      await refreshProfile();
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      setNotice("プロフィールを更新しました。");
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存に失敗しました。");
    } finally {
      setIsSaving(false);
    }
  };

  if (isChecking) return <PageLoading />;

  const displayUrl = previewUrl ?? currentAvatarUrl;

  return (
    <MyPageSubpage title="アカウント設定">
      <main className="mx-auto max-w-screen-sm px-6 py-16">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Avatar section */}
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="group relative h-24 w-24 overflow-hidden rounded-full bg-gray-200 focus:ring-2 focus:ring-brand focus:ring-offset-2 focus:outline-none"
                aria-label="プロフィール画像を選択"
              >
                {displayUrl ? (
                  <Image
                    src={displayUrl}
                    alt="アバター"
                    width={96}
                    height={96}
                    className="h-full w-full object-cover"
                    unoptimized
                  />
                ) : (
                  <CircleUserRound className="mx-auto h-10 w-10 text-gray-500" />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
                  <Camera className="h-6 w-6 text-white" />
                </div>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept={AVATAR_IMAGE_TYPES.join(",")}
                className="hidden"
                onChange={handleFileSelect}
              />
              <p className="text-xs text-gray-400">タップして画像を変更</p>
            </div>

            {/* Username section */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900">ユーザ名</h2>
              <p className="mt-2 text-sm text-gray-500">
                表示名を変更できます。
              </p>
              <label className="mt-4 flex flex-col gap-2 text-sm font-medium text-gray-700">
                ユーザ名
                <input
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-brand focus:outline-none"
                  placeholder="2〜20文字"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-full bg-brand py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "保存中..." : "変更する"}
            </button>
          </form>

          {notice ? (
            <p className="mt-4 text-sm text-green-600">{notice}</p>
          ) : null}
          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        </div>
      </main>

      {cropSrc && (
        <ImageCropModal
          imageSrc={cropSrc}
          maxSide={AVATAR_MAX_SIDE}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      )}
    </MyPageSubpage>
  );
};

export default SettingsPage;
