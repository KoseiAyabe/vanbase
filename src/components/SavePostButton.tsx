"use client";

import { Bookmark } from "lucide-react";
import { useSavePost } from "@/lib/hooks/useSavePost";

type Props = {
  postId: string;
  className?: string;
};

const SavePostButton = ({ postId, className }: Props) => {
  const { isSaved, toggle } = useSavePost(postId);

  return (
    <button
      type="button"
      onClick={toggle}
      className={
        className ??
        `flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-sm transition ${
          isSaved
            ? "border-[var(--accent-strong)] bg-[var(--accent-strong)] text-white"
            : "border-gray-200 bg-white text-gray-800 hover:border-[var(--accent-strong)] hover:text-[var(--accent-strong)]"
        }`
      }
    >
      <Bookmark
        className="h-4 w-4"
        fill={isSaved ? "currentColor" : "none"}
      />
      {isSaved ? "保存済み" : "保存"}
    </button>
  );
};

export default SavePostButton;
