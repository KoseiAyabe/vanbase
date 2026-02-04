"use client";

import { supabaseFetch, supabaseStorage } from "@/lib/supabase/client";

const POST_IMAGE_BUCKET = "vanbase-beta";

type UploadResult = {
  path: string;
  sort_order: number;
  mime: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
};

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

  const uploads: UploadResult[] = [];

  for (const [index, file] of files.entries()) {
    const extension = (file.name.split(".").pop() ?? "jpg").toLowerCase();
    const filePath = `posts/${postId}/${crypto.randomUUID()}.${extension}`;

    const { data, error } = await supabaseStorage.storage
      .from(POST_IMAGE_BUCKET)
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error || !data?.path) {
      throw new Error(
        error?.message ?? "画像のアップロードに失敗しました。",
      );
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

  await supabaseFetch("post_images", {}, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify(
      uploads.map((upload) => ({
        post_id: postId,
        ...upload,
      })),
    ),
  });

  return uploads;
}

export async function uploadPostImagesOnly(postId: string, files: File[]) {
  return buildUploads(postId, files);
}
