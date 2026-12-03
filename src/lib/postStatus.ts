import type { PostStatus } from "@/config/posts";

export type StatusBadge = {
  label: string;
  // Background classes of the badge on the photo
  color: string;
};

const STATUS_BADGES: Record<PostStatus, StatusBadge> = {
  open: { label: "募集中", color: "bg-red-500/80" },
  closed: { label: "募集終了", color: "bg-slate-500/80" },
  draft: { label: "下書き", color: "bg-yellow-500/80" },
  deleted: { label: "削除済み", color: "bg-red-600/80" },
};

/** The badge shown on a post's photo in cards and detail pages */
export function getStatusBadge(status: PostStatus): StatusBadge {
  return STATUS_BADGES[status];
}

// On My Posts the owner sees every status side by side, so an open post reads 公開中
const MY_POST_OPEN_BADGE: StatusBadge = {
  label: "公開中",
  color: "bg-green-600/80",
};

export function getMyPostStatusBadge(status: PostStatus): StatusBadge {
  return status === "open" ? MY_POST_OPEN_BADGE : STATUS_BADGES[status];
}
