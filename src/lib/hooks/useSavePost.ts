"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isPostSaved, setPostSaved } from "@/lib/savedPosts";

/**
 * Saved state of one post, with an optimistic toggle.
 * Pass initialSaved when the caller already knows the post is saved (the Saved list).
 */
export function useSavePost(postId?: string, initialSaved = false) {
  const [isSaved, setIsSaved] = useState(initialSaved);
  const router = useRouter();

  useEffect(() => {
    if (!postId || initialSaved) return;

    let cancelled = false;
    isPostSaved(postId).then((saved) => {
      if (!cancelled) setIsSaved(saved);
    });

    return () => {
      cancelled = true;
    };
  }, [postId, initialSaved]);

  const toggle = async () => {
    if (!postId) return;

    const next = !isSaved;
    setIsSaved(next);

    const result = await setPostSaved(postId, next);
    if (result === "ok") return;

    setIsSaved(!next);
    if (result === "signed_out") router.push("/login");
  };

  return { isSaved, toggle };
}
