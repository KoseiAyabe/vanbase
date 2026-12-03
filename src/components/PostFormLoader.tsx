"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useAuthGuard } from "@/lib/auth/useAuthGuard";
import { loadOwnPost } from "@/lib/savePost";

type Props<T> = {
  // The post to edit; leave out for a new post
  slug?: string;
  // Rendered once the user is signed in and, when editing, the post has loaded
  children: (post: T | null) => ReactNode;
};

type LoadState<T> =
  | { status: "loading" }
  | { status: "loaded"; post: T }
  | { status: "failed"; message: string };

function PageMessage({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <div
      className={`flex min-h-screen items-center justify-center text-sm ${error ? "text-red-500" : "text-gray-500"}`}
    >
      {children}
    </div>
  );
}

// Signs the user in (and asks for a username) before showing a post form
const PostFormLoader = <T,>({ slug, children }: Props<T>) => {
  const { isChecking } = useAuthGuard();
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });

  useEffect(() => {
    if (!slug || isChecking) return;

    let cancelled = false;
    loadOwnPost<T>(slug)
      .then((post) => {
        if (!cancelled) setState({ status: "loaded", post });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: "failed",
            message:
              error instanceof Error
                ? error.message
                : "投稿の取得に失敗しました。",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug, isChecking]);

  if (isChecking) return <PageMessage>読み込み中...</PageMessage>;
  if (!slug) return children(null);
  if (state.status === "failed") {
    return <PageMessage error>{state.message}</PageMessage>;
  }
  if (state.status === "loading")
    return <PageMessage>読み込み中...</PageMessage>;
  return children(state.post);
};

export default PostFormLoader;
