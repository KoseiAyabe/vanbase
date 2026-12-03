"use client";

import { useState } from "react";
import Link from "next/link";
import type { PostCategory, PostStatus } from "@/config/posts";
import { changePostStatus } from "@/lib/myPosts";
import { CLOSED_LABELS } from "@/lib/postStatus";

type Action = {
  label: string;
  to: PostStatus;
  // Asked before the change; changes without it happen right away
  confirm?: string;
  color: string;
};

const BUTTON =
  "flex-1 rounded-lg py-2 text-center text-xs font-semibold text-white transition disabled:opacity-50";
const GREEN = "bg-green-600/80 hover:bg-green-50 hover:text-green-700";
const SLATE = "bg-slate-500/80 hover:bg-slate-50 hover:text-slate-600";
const YELLOW = "bg-yellow-500/80 hover:bg-yellow-50 hover:text-yellow-700";
const RED = "bg-red-600/80 hover:bg-red-50 hover:text-red-600";

const TO_DRAFT: Action = {
  label: "下書きに戻す",
  to: "draft",
  confirm: "この投稿を下書きに戻しますか？",
  color: YELLOW,
};
const TO_DELETED: Action = {
  label: "削除",
  to: "deleted",
  confirm: "この投稿を削除しますか？",
  color: RED,
};
const TO_OPEN: Action = { label: "公開", to: "open", color: GREEN };

// What the owner can do with a post in each status; closing is named after the category
function actionsFor(status: PostStatus, category: PostCategory): Action[] {
  const closedLabel = CLOSED_LABELS[category];
  switch (status) {
    case "open":
      return [
        {
          label: closedLabel,
          to: "closed",
          confirm: `この投稿を「${closedLabel}」にしますか？`,
          color: SLATE,
        },
        TO_DRAFT,
        TO_DELETED,
      ];
    case "closed":
      return [{ ...TO_OPEN, label: "募集再開" }, TO_DELETED];
    case "draft":
      return [TO_OPEN, TO_DELETED];
    case "deleted":
      return [TO_OPEN, TO_DRAFT];
  }
}

type Props = {
  post: {
    id: string;
    slug: string;
    category: PostCategory;
    status: PostStatus;
  };
  // Called after the server has stored the new status
  onChanged: (status: PostStatus) => void;
};

/** Edit and status buttons under a card on My Posts */
export default function MyPostActions({ post, onChanged }: Props) {
  const [isBusy, setIsBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const run = async (action: Action) => {
    if (action.confirm && !window.confirm(action.confirm)) return;
    setIsBusy(true);
    setFailed(false);
    try {
      await changePostStatus(post.id, action.to);
      onChanged(action.to);
    } catch {
      setFailed(true);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Link
          href={`/${post.category}/${post.slug}/edit`}
          className={`${BUTTON} bg-blue-500 hover:bg-blue-50 hover:text-blue-600`}
        >
          編集
        </Link>
        {actionsFor(post.status, post.category).map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => run(action)}
            disabled={isBusy}
            className={`${BUTTON} ${action.color}`}
          >
            {action.label}
          </button>
        ))}
      </div>
      {failed && (
        <p className="text-xs text-red-500">
          変更できませんでした。時間をおいて再度お試しください。
        </p>
      )}
    </div>
  );
}
