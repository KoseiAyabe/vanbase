"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

const MESSAGES: Record<string, string> = {
  created: "投稿が完了しました。",
  updated: "投稿を更新しました。",
};

// The confirmation shown on a detail page after the post form sends the user there (?saved=created)
const PostSavedNotice = () => {
  const searchParams = useSearchParams();
  const [message] = useState(() => MESSAGES[searchParams?.get("saved") ?? ""]);

  // Drop the parameter so a reload or a shared link does not show the message again
  useEffect(() => {
    if (!message) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("saved");
    window.history.replaceState(window.history.state, "", url);
  }, [message]);

  if (!message) return null;

  return (
    <div
      role="status"
      className="mx-auto mt-4 flex max-w-screen-sm items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0" />
      {message}
    </div>
  );
};

export default PostSavedNotice;
