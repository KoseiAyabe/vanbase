import { STORAGE_BUCKET } from "@/config/storage";
import { supabaseStorage } from "@/lib/supabase/client";

/**
 * Public URL of an avatar. A new avatar keeps the same file name (avatars/<user id>.<ext>),
 * so the profile's updated_at is added as a version to get past the browser cache.
 */
export function getAvatarUrl(avatarPath: string, version?: string): string {
  const { data } = supabaseStorage.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(avatarPath);

  return version
    ? `${data.publicUrl}?v=${encodeURIComponent(version)}`
    : data.publicUrl;
}
