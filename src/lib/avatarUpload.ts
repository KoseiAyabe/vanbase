import {
  AVATAR_IMAGE_TYPES,
  MAX_IMAGE_FILE_SIZE,
  MAX_IMAGE_FILE_SIZE_MB,
  STORAGE_BUCKET,
} from "@/config/storage";
import { supabaseStorage } from "@/lib/supabase/client";

function extFromMime(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  return "webp";
}

export async function uploadAvatar(
  file: File,
  userId: string,
): Promise<string> {
  if (!AVATAR_IMAGE_TYPES.includes(file.type)) {
    throw new Error("JPEG・PNG・WebP形式の画像を選択してください。");
  }
  if (file.size > MAX_IMAGE_FILE_SIZE) {
    throw new Error(
      `ファイルサイズは${MAX_IMAGE_FILE_SIZE_MB}MB以下にしてください。`,
    );
  }

  const ext = extFromMime(file.type);
  const path = `avatars/${userId}.${ext}`;

  const { error } = await supabaseStorage.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type });

  if (error) {
    throw new Error(`アップロードに失敗しました: ${error.message}`);
  }

  return path;
}
