import type { PostCategory } from "@/config/posts";
import { STORAGE_BUCKET } from "@/config/storage";
import type { PostImage } from "@/lib/supabase/types";

// Shown when a post has no photos: a house, a briefcase or a shopping bag
export function getPlaceholderImage(category: PostCategory): string {
  return `/images/placeholders/${category}.svg`;
}

export function getPostImageUrl(imagePath: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  }

  return `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${imagePath}`;
}

/**
 * URL of a stored image path. Uploaded photos live in Storage (posts/<post id>/…);
 * the demo photos of the seed data are files in the app (/demo/…), and full URLs are kept.
 */
export function toImageUrl(path: string): string {
  return path.startsWith("/") || path.startsWith("http")
    ? path
    : getPostImageUrl(path);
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

/** The photos of a post in their saved order, or the category's placeholder when it has none */
export function getImageUrls(
  images: PostImageRef[] | null | undefined,
  category: PostCategory,
): string[] {
  const urls = sortImages(images)
    .filter((image) => image.path)
    .map((image) => toImageUrl(image.path));
  return urls.length > 0 ? urls : [getPlaceholderImage(category)];
}

/** The first photo of a post for its card */
export function getListingImage(
  images: PostImageRef[] | null | undefined,
  category: PostCategory,
): string {
  return getImageUrls(images, category)[0];
}
