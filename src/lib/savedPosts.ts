import { authFetch } from "@/lib/auth/authFetch";

type PendingCheck = {
  postIds: Set<string>;
  result: Promise<Set<string>>;
};

let pendingCheck: PendingCheck | null = null;

async function fetchSavedPostIds(postIds: string[]): Promise<Set<string>> {
  try {
    const res = await authFetch("/api/saved-posts/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postIds }),
    });
    if (!res?.ok) return new Set();
    const json: { savedPostIds: string[] } = await res.json();
    return new Set(json.savedPostIds);
  } catch {
    return new Set();
  }
}

/**
 * Whether the signed-in user has saved the post.
 * Cards that mount together (a page of results, or one infinite scroll batch) ask at
 * the same time; their ids are collected and checked with a single request.
 */
export function isPostSaved(postId: string): Promise<boolean> {
  if (!pendingCheck) {
    const postIds = new Set<string>();
    const result = new Promise<Set<string>>((resolve) => {
      // Runs after every card in the current render has added its id
      setTimeout(() => {
        pendingCheck = null;
        resolve(fetchSavedPostIds([...postIds]));
      }, 0);
    });
    pendingCheck = { postIds, result };
  }

  pendingCheck.postIds.add(postId);
  return pendingCheck.result.then((savedIds) => savedIds.has(postId));
}

/**
 * Save or unsave a post. Resolves to "signed_out" when nobody is signed in,
 * otherwise to whether the change was stored.
 */
export async function setPostSaved(
  postId: string,
  saved: boolean,
): Promise<"ok" | "failed" | "signed_out"> {
  try {
    const res = saved
      ? await authFetch("/api/saved-posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ postId }),
        })
      : await authFetch(`/api/saved-posts/${postId}`, { method: "DELETE" });
    if (!res) return "signed_out";
    return res.ok ? "ok" : "failed";
  } catch {
    return "failed";
  }
}
