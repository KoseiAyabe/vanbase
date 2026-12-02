import { STORAGE_BUCKET } from "@/config/storage";
import { supabaseStorage } from "@/lib/supabase/client";

export function getAvatarUrl(avatarPath: string): string {
  const { data } = supabaseStorage.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(avatarPath);

  return `${data.publicUrl}?t=${Date.now()}`;
}
