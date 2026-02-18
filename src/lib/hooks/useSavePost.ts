"use client";

import { useCallback, useEffect, useState } from "react";
import { supabaseAuth } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function useSavePost(postId?: string, initialSaved = false) {
  const [isSaved, setIsSaved] = useState(initialSaved);
  const router = useRouter();

  useEffect(() => {
    if (!postId || initialSaved) return;

    let cancelled = false;

    (async () => {
      const { data: sessionData } = await supabaseAuth.auth.getSession();
      if (!sessionData.session || cancelled) return;

      try {
        const res = await fetch(`/api/saved-posts/${postId}`, {
          headers: {
            Authorization: `Bearer ${sessionData.session.access_token}`,
          },
        });
        if (!res.ok || cancelled) return;
        const json = await res.json();
        if (!cancelled) setIsSaved(json.saved);
      } catch {
        // ignore
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [postId, initialSaved]);

  const toggle = useCallback(async () => {
    if (!postId) return;

    const { data: sessionData } = await supabaseAuth.auth.getSession();
    if (!sessionData.session) {
      router.push("/login");
      return;
    }

    const prev = isSaved;
    setIsSaved(!prev);

    try {
      const res = prev
        ? await fetch(`/api/saved-posts/${postId}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${sessionData.session.access_token}`,
            },
          })
        : await fetch("/api/saved-posts", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${sessionData.session.access_token}`,
            },
            body: JSON.stringify({ postId }),
          });

      if (!res.ok) {
        setIsSaved(prev);
      }
    } catch {
      setIsSaved(prev);
    }
  }, [postId, isSaved, router]);

  return { isSaved, toggle };
}
