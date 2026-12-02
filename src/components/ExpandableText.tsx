"use client";

import { useState } from "react";

type ExpandableTextProps = {
  text: string;
  maxLength?: number;
  showToggle?: boolean;
};

export default function ExpandableText({
  text,
  maxLength = 100,
  showToggle = true,
}: ExpandableTextProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const shouldTruncate = text.length > maxLength;
  const displayText =
    isExpanded || !shouldTruncate ? text : text.slice(0, maxLength) + "...";

  const renderTextWithLineBreaks = (str: string) => {
    return str.split("\n").map((line, index, array) => (
      <span key={index}>
        {line}
        {index < array.length - 1 && <br />}
      </span>
    ));
  };

  return (
    <div className="space-y-2">
      <p className="leading-7 text-gray-800">
        {renderTextWithLineBreaks(displayText)}
      </p>
      {shouldTruncate && showToggle && (
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm font-semibold text-[var(--accent-strong)] underline-offset-4 transition hover:underline"
        >
          {isExpanded ? "閉じる" : "続きを読む"}
        </button>
      )}
    </div>
  );
}
