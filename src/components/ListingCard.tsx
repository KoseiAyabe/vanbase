"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, MapPin, Share2 } from "lucide-react";
import { ReactNode, useState } from "react";
import { useSavePost } from "@/lib/hooks/useSavePost";
import type { StatusBadge } from "@/lib/postStatus";

export interface ListingCardData {
  id?: string;
  title: string;
  area: string;
  description: string;
  postedAt: string;
  imageUrl: string;
  slug: string;
  subtitle?: string;
}

// Options the pages pass through the category cards (RentListingCard and the others)
export type ListingCardOptions = {
  // Replaces the badge for the post's status (My Posts shows its own labels)
  statusBadge?: StatusBadge;
  // Buttons under the card (My Posts status actions)
  renderActions?: () => ReactNode;
  // The save button is hidden on the user's own posts
  showSave?: boolean;
  defaultSaved?: boolean;
  onSaveChange?: (saved: boolean) => void;
  // Loads the photo right away instead of lazily; set on the first card of a list (the LCP image)
  eager?: boolean;
  // Drafts and deleted posts have no detail page: their cards are not links and cannot be shared
  isPublic?: boolean;
};

type Props<T extends ListingCardData> = ListingCardOptions & {
  listing: T;
  basePath: string;
  renderMetadata?: (listing: T) => ReactNode;
  renderDescription?: (listing: T) => ReactNode;
};

const ListingCard = <T extends ListingCardData>({
  listing,
  basePath,
  renderMetadata,
  renderDescription,
  renderActions,
  statusBadge,
  showSave = true,
  defaultSaved,
  onSaveChange,
  eager = false,
  isPublic = true,
}: Props<T>) => {
  const [copied, setCopied] = useState(false);
  const { title, area, description, imageUrl, slug, postedAt, subtitle } =
    listing;
  const { isSaved, toggle: toggleSave } = useSavePost(listing.id, defaultSaved);

  const handleShare = async () => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/${basePath}/${slug}`;

    // Copy the link first
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be unavailable (e.g. no permission); the share sheet below still works
    }

    // Then open the share sheet where the Web Share API is available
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
    <article className="overflow-hidden bg-white shadow-sm ring-1 ring-gray-100">
      <CardLink href={isPublic ? `/${basePath}/${slug}` : null}>
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={imageUrl}
            alt={`${title}の写真`}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 600px"
            loading={eager ? "eager" : "lazy"}
          />
          {statusBadge && (
            <span
              className={`absolute top-3 left-3 rounded-full px-4.5 py-1.5 text-sm font-semibold text-white ${statusBadge.color}`}
            >
              {statusBadge.label}
            </span>
          )}
        </div>
      </CardLink>
      <div className="flex flex-col gap-3 px-5 py-5">
        <CardLink href={isPublic ? `/${basePath}/${slug}` : null}>
          <h2 className="text-lg leading-6 font-semibold text-gray-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm font-medium text-gray-500">{subtitle}</p>
          )}
        </CardLink>

        {renderMetadata ? (
          renderMetadata(listing)
        ) : (
          <div className="grid grid-cols-2 gap-3 text-[13px] font-medium text-gray-700">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-lg">
                <MapPin className="h-5 w-5 text-gray-400" />
                <span>{area}</span>
              </div>
            </div>
          </div>
        )}

        {renderDescription ? (
          renderDescription(listing)
        ) : (
          <p className="line-clamp-2 text-sm leading-6 text-gray-700">
            {description}
          </p>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{postedAt}</span>
          <div className="flex gap-2">
            {isPublic && (
              <button
                type="button"
                onClick={handleShare}
                aria-label="共有する"
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:text-accent-strong"
              >
                <Share2 className="h-5 w-5" />
                {copied && (
                  <div className="absolute bottom-full mb-2 rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold whitespace-nowrap text-white">
                    URLをコピーしました
                  </div>
                )}
              </button>
            )}
            {showSave && listing.id && (
              <button
                type="button"
                aria-label="お気に入りに追加"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleSave();
                  if (onSaveChange) onSaveChange(!isSaved);
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition hover:text-accent-strong ${
                  isSaved ? "text-accent-strong" : "text-gray-400"
                }`}
              >
                <Bookmark
                  className="h-5 w-5"
                  fill={isSaved ? "currentColor" : "none"}
                />
              </button>
            )}
          </div>
        </div>
        {renderActions && (
          <div className="border-t border-gray-100 pt-3">{renderActions()}</div>
        )}
      </div>
    </article>
  );
};

export default ListingCard;

// The photo and the title link to the detail page when the post has one
function CardLink({
  href,
  children,
}: {
  href: string | null;
  children: ReactNode;
}) {
  return href ? (
    <Link href={href} className="block">
      {children}
    </Link>
  ) : (
    <div>{children}</div>
  );
}
