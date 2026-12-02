"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

type ShareButtonProps = {
  slug: string;
  path: "rent" | "job" | "market";
  title: string;
  area: string;
  className?: string;
};

export default function ShareButton({
  slug,
  path,
  title,
  area,
  className = "",
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/${path}/${slug}`;

    // 常にURLだけをコピー
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be unavailable (e.g. no permission); the share sheet below still works
    }

    // Web Share API が利用可能な場合、共有メニューを開く
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: `${title} - ${area}`,
          url: url,
        });
      } catch {
        // The user closed the share sheet
      }
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={handleShare}
        className="flex items-center justify-center gap-2"
        aria-label="共有する"
      >
        <Share2 className="h-4 w-4" />
        共有
      </button>
      {copied && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold text-white">
          URLをコピーしました
        </div>
      )}
    </div>
  );
}
