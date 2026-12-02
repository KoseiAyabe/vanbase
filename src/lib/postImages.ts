import { STORAGE_BUCKET } from "@/config/storage";
import type { PostImage } from "./supabase/types";

export const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80";

export function getPostImageUrl(imagePath: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  }

  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${imagePath}`;
}

type ListingImageSource = {
  image_url?: string | null;
  image_path?: string | null;
  thumbnail_url?: string | null;
  post_images?: PostImage[] | null;
};

export function sortImages(images?: PostImage[] | null) {
  if (!images) {
    return [];
  }

  return [...images].sort((a, b) => {
    const orderA = a.sort_order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.sort_order ?? Number.MAX_SAFE_INTEGER;

    return orderA - orderB;
  });
}

export function getImageUrls(images?: PostImage[] | null) {
  const sorted = sortImages(images);

  if (sorted.length === 0) {
    return [PLACEHOLDER_IMAGE];
  }

  return sorted.map((image) => {
    if (!image.path) {
      return PLACEHOLDER_IMAGE;
    }
    // ファイルパスがすでに完全なURLの場合はそのまま返す、そうでなければURLを構築する
    return image.path.startsWith("http")
      ? image.path
      : getPostImageUrl(image.path);
  });
}

export function getListingImage(source: ListingImageSource) {
  const directImage =
    source.image_url ?? source.image_path ?? source.thumbnail_url;

  if (directImage) {
    return directImage;
  }

  return getImageUrls(source.post_images)[0] ?? PLACEHOLDER_IMAGE;
}
