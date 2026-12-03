/**
 * The lists on My Page (the user's own posts and saved posts), read through the API routes
 * with the user's token. Both return MY_LIST_PAGE_SIZE posts per request and a cursor
 * for the next request.
 */

import type { PostStatus } from "@/config/posts";
import { authFetch } from "@/lib/auth/authFetch";
import type { PostFeedRecord } from "@/lib/supabase/types";

// "public" shows open and closed posts together
export type MyPostsTab = "public" | "draft" | "deleted";

type Page<Cursor> = {
  posts: PostFeedRecord[];
  nextCursor: Cursor | null;
};

type MyPostsCursor = { updated_at: string; id: string };
type SavedPostsCursor = { created_at: string; id: string };

async function getPage<Cursor>(url: string): Promise<Page<Cursor>> {
  const res = await authFetch(url);
  if (!res?.ok) throw new Error("Failed to load the list");
  return res.json();
}

export function fetchMyPosts(
  tab: MyPostsTab,
  cursor: MyPostsCursor | null,
): Promise<Page<MyPostsCursor>> {
  const params = new URLSearchParams({ status: tab });
  if (cursor) {
    params.set("cursor_updated_at", cursor.updated_at);
    params.set("cursor_id", cursor.id);
  }
  return getPage(`/api/posts/my?${params}`);
}

export function fetchSavedPosts(
  cursor: SavedPostsCursor | null,
): Promise<Page<SavedPostsCursor>> {
  const params = new URLSearchParams();
  if (cursor) {
    params.set("cursor_created_at", cursor.created_at);
    params.set("cursor_id", cursor.id);
  }
  return getPage(`/api/saved-posts?${params}`);
}

// Keeps the cursor between requests; a feed starts over by creating a new loader
function cursorLoader<Cursor>(
  fetchPage: (cursor: Cursor | null) => Promise<Page<Cursor>>,
) {
  let cursor: Cursor | null = null;
  return async () => {
    const page = await fetchPage(cursor);
    cursor = page.nextCursor;
    return { items: page.posts, hasMore: page.nextCursor !== null };
  };
}

/** loadMore for InfiniteScrollFeed on one My Posts tab */
export function myPostsLoader(tab: MyPostsTab) {
  return cursorLoader<MyPostsCursor>((cursor) => fetchMyPosts(tab, cursor));
}

/** loadMore for InfiniteScrollFeed on the Saved page */
export function savedPostsLoader() {
  return cursorLoader<SavedPostsCursor>(fetchSavedPosts);
}

/** Changes the status of one of the user's posts; throws when it fails */
export async function changePostStatus(
  postId: string,
  status: PostStatus,
): Promise<void> {
  const res = await authFetch(`/api/posts/${postId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res?.ok) throw new Error("Failed to change the status");
}

/** The numbers on My Page; null when they cannot be loaded */
export async function fetchMyCounts(): Promise<{
  posts: number;
  saved: number;
} | null> {
  const res = await authFetch("/api/profile/counts").catch(() => null);
  if (!res?.ok) return null;
  return res.json();
}
