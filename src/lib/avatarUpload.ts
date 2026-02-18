import { supabaseStorage } from "@/lib/supabase/client";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB
const BUCKET = "vanbase-beta";

function extFromMime(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  return "webp";
}

export async function uploadAvatar(
  file: File,
  userId: string,
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("JPEG・PNG・WebP形式の画像を選択してください。");
  }
  if (file.size > MAX_SIZE) {
    throw new Error("ファイルサイズは2MB以下にしてください。");
  }

  const ext = extFromMime(file.type);
  const path = `avatars/${userId}.${ext}`;

  const { error } = await supabaseStorage.storage
    .from(BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type });

  if (error) {
    throw new Error(`アップロードに失敗しました: ${error.message}`);
  }

  return path;
}
