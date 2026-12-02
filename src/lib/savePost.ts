/**
 * Loading and saving posts from the forms (browser only). The same steps for every
 * category: upload the new photos, then call create_<category>_post or update_<category>_post.
 */

import type { PostCategory } from "@/config/posts";
import { authFetch } from "@/lib/auth/authFetch";
import { buildImagePayload, type ImageItem } from "@/lib/postForm";
import { uploadPostImages } from "@/lib/postImageUploads";
import { supabase } from "@/lib/supabase/client";

/** The signed-in user's post with its details and photos, for the edit page */
export async function loadOwnPost<T>(slug: string): Promise<T> {
  const res = await authFetch(`/api/posts/${encodeURIComponent(slug)}`);
  if (!res) throw new Error("ログインが必要です。");
  if (!res.ok) {
    const payload: { message?: string } = await res.json().catch(() => ({}));
    throw new Error(payload.message ?? "投稿の取得に失敗しました。");
  }
  return res.json();
}

type PostPayload = {
  post: Record<string, unknown>;
  details: Record<string, unknown>;
};

type ExistingPost = { id: string; slug: string };

/**
 * Creates the post, or updates it when existing is given, and returns its slug.
 * The database sets the owner, status, expiry and visibility.
 */
export async function savePost(
  category: PostCategory,
  payload: PostPayload,
  images: ImageItem[],
  existing?: ExistingPost,
): Promise<string> {
  const id = existing?.id ?? crypto.randomUUID();
  const slug = existing?.slug ?? `${category}-${Date.now()}`;

  const newFiles = images.flatMap((item) =>
    item.type === "new" ? [item.file] : [],
  );
  const uploads = await uploadPostImages(id, newFiles);
  const imageRows = buildImagePayload(images, uploads);
  const detailsParam = `p_${category}_details`;

  const { error } = existing
    ? await supabase.rpc(`update_${category}_post`, {
        p_post_id: id,
        p_post: payload.post,
        [detailsParam]: payload.details,
        p_all_images: imageRows,
      })
    : await supabase.rpc(`create_${category}_post`, {
        p_post: { ...payload.post, id, slug },
        [detailsParam]: payload.details,
        p_post_images: imageRows,
      });

  if (error) {
    throw new Error(
      "投稿を保存できませんでした。時間をおいて再度お試しください。",
    );
  }
  return slug;
}
