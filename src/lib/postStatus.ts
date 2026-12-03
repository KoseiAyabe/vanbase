import {
  PUBLIC_POST_STATUSES,
  type PostCategory,
  type PostStatus,
} from "@/config/posts";

export type StatusBadge = {
  label: string;
  // Background classes of the badge on the photo
  color: string;
};

// A closed post reads differently in each category: the room is taken, the job is filled, the item is sold
export const CLOSED_LABELS: Record<PostCategory, string> = {
  rent: "成約済み",
  job: "募集終了",
  market: "SOLD",
};

const COLORS: Record<PostStatus, string> = {
  open: "bg-red-500/80",
  closed: "bg-slate-500/80",
  draft: "bg-yellow-500/80",
  deleted: "bg-red-600/80",
};

const LABELS: Record<Exclude<PostStatus, "closed">, string> = {
  open: "募集中",
  draft: "下書き",
  deleted: "削除済み",
};

/** The badge shown on a post's photo in cards and detail pages */
export function getStatusBadge(
  status: PostStatus,
  category: PostCategory,
): StatusBadge {
  return {
    label: status === "closed" ? CLOSED_LABELS[category] : LABELS[status],
    color: COLORS[status],
  };
}

// On My Posts the owner sees every status side by side, so an open post reads 公開中
export function getMyPostStatusBadge(
  status: PostStatus,
  category: PostCategory,
): StatusBadge {
  return status === "open"
    ? { label: "公開中", color: "bg-green-600/80" }
    : getStatusBadge(status, category);
}

/**
 * Where the owner finds a post: its detail page, or the My Posts tab for a draft or a
 * deleted post, which have no public page.
 */
export function ownPostHref(
  category: PostCategory,
  post: { slug: string; status: PostStatus },
): string {
  return PUBLIC_POST_STATUSES.includes(post.status)
    ? `/${category}/${post.slug}`
    : `/mypage/myposts?tab=${post.status}`;
}

/** Where the post form goes after saving, with ?saved= for the confirmation message */
export function afterSaveHref(
  category: PostCategory,
  slug: string,
  existing: { status: PostStatus } | null,
): string {
  // A new post starts open
  const href = ownPostHref(category, {
    slug,
    status: existing?.status ?? "open",
  });
  const saved = existing ? "updated" : "created";
  return `${href}${href.includes("?") ? "&" : "?"}saved=${saved}`;
}
