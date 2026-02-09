"use client";

import { supabaseAuth } from "@/lib/supabase/client";

const POST_IMAGE_BUCKET = "vanbase-beta";
const MAX_RETRY_ATTEMPTS = 3;
const INITIAL_RETRY_DELAY = 1000; // 1秒

type UploadResult = {
  path: string;
  sort_order: number;
  mime: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
};

// リトライ用のsleep関数
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 指数バックオフを使用したリトライ関数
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
        console.log(
          `アップロード失敗 (試行 ${attempt + 1}/${maxAttempts})。${delay}ms後に再試行します...`,
          error,
        );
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

  // セッション情報の確認
  const { data: { session }, error: sessionError } = await supabaseAuth.auth.getSession();
  if (!session) {
    throw new Error("ログインセッションが見つかりません。再度ログインしてください。");
  }

  const uploads: UploadResult[] = [];

  for (const [index, file] of files.entries()) {
    const extension = (file.name.split(".").pop() ?? "jpg").toLowerCase();
    const filePath = `posts/${postId}/${crypto.randomUUID()}.${extension}`;

    const { data } = await retryWithBackoff(async () => {
      const uploadResult = await supabaseAuth.storage
        .from(POST_IMAGE_BUCKET)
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

export async function uploadPostImages(postId: string, files: File[]) {
  const uploads = await buildUploads(postId, files);

  const { error } = await supabaseAuth
    .from("post_images")
    .insert(
      uploads.map((upload) => ({
        post_id: postId,
        ...upload,
      }))
    );

  if (error) {
    throw new Error(error.message);
  }

  return uploads;
}

export async function uploadPostImagesOnly(postId: string, files: File[]) {
  return buildUploads(postId, files);
}