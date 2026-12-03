import { Loader2 } from "lucide-react";

/** A spinner in the middle of the screen, shown while a page loads or checks the sign-in */
export default function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface">
      <Loader2
        className="h-8 w-8 animate-spin text-gray-400"
        aria-label="読み込み中"
      />
    </div>
  );
}
