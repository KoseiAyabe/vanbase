import { supabaseStorage } from "@/lib/supabase/client";

const BUCKET = "vanbase-beta";

export function getAvatarUrl(avatarPath: string): string {
  const { data } = supabaseStorage.storage
    .from(BUCKET)
    .getPublicUrl(avatarPath);

  return `${data.publicUrl}?t=${Date.now()}`;
}
