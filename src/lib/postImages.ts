import { STORAGE_BUCKET } from "@/config/storage";
import type { PostImage } from "@/lib/supabase/types";

export const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80";

export function getPostImageUrl(imagePath: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  }

  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${imagePath}`;
}

// Lists and detail pages select only these two columns of post_images
type PostImageRef = Pick<PostImage, "path" | "sort_order">;

export function sortImages<T extends PostImageRef>(images?: T[] | null): T[] {
  if (!images) {
    return [];
  }

  return [...images].sort((a, b) => {
    const orderA = a.sort_order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.sort_order ?? Number.MAX_SAFE_INTEGER;

    return orderA - orderB;
  });
}

export function getImageUrls(images?: PostImageRef[] | null) {
  const sorted = sortImages(images);

  if (sorted.length === 0) {
    return [PLACEHOLDER_IMAGE];
  }

  return sorted.map((image) => {
    if (!image.path) {
      return PLACEHOLDER_IMAGE;
    }
    // A full URL is used as is; a storage path becomes its public URL
    return image.path.startsWith("http")
      ? image.path
      : getPostImageUrl(image.path);
  });
}

/** The first photo of a post for its card, or the placeholder when it has none */
export function getListingImage(images?: PostImageRef[] | null): string {
  return getImageUrls(images)[0];
}
