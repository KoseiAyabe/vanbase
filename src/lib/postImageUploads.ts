"use client";

import { STORAGE_BUCKET } from "@/config/storage";
import { supabase } from "@/lib/supabase/client";

const MAX_RETRY_ATTEMPTS = 3;
const INITIAL_RETRY_DELAY = 1000; // 1 second

type UploadResult = {
  path: string;
  sort_order: number;
  mime: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
};

// Waits before the next attempt
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Tries up to three times, waiting 1s and then 2s between attempts
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxAttempts: number = MAX_RETRY_ATTEMPTS,
  initialDelay: number = INITIAL_RETRY_DELAY,
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxAttempts - 1) {
        const delay = initialDelay * Math.pow(2, attempt);
        await sleep(delay);
      }
    }
  }

  throw lastError || new Error("リトライに失敗しました");
}

async function getImageDimensions(file: File) {
  try {
    const bitmap = await createImageBitmap(file);
    const dimensions = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return dimensions;
  } catch {
    return { width: null, height: null };
  }
}

async function buildUploads(postId: string, files: File[]) {
  if (files.length === 0) {
    return [];
  }

  // Uploads need a signed-in user (see the storage policies)
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) {
    throw new Error(
      "ログインセッションが見つかりません。再度ログインしてください。",
    );
  }

  const uploads: UploadResult[] = [];

  for (const [index, file] of files.entries()) {
    const extension = (file.name.split(".").pop() ?? "jpg").toLowerCase();
    const filePath = `posts/${postId}/${crypto.randomUUID()}.${extension}`;

    const { data } = await retryWithBackoff(async () => {
      const uploadResult = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadResult.error) {
        throw new Error(uploadResult.error.message);
      }

      return uploadResult;
    });

    if (!data?.path) {
      throw new Error("画像のアップロードに失敗しました。");
    }

    const dimensions = await getImageDimensions(file);

    uploads.push({
      path: data.path,
      sort_order: index,
      mime: file.type || null,
      bytes: file.size,
      width: dimensions.width,
      height: dimensions.height,
    });
  }

  return uploads;
}

/** Uploads the photos to posts/<post id>/ and returns their rows for the post_images table */
export async function uploadPostImages(postId: string, files: File[]) {
  return buildUploads(postId, files);
}
