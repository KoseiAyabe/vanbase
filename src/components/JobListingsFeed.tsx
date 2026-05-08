"use client";
import { useCallback } from "react";
import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import JobListingCard from "@/components/JobListingCard";
import { fetchJobListings } from "@/lib/job";
import type { JobSummary } from "@/lib/job";

export const PAGE_SIZE = 20;

type Props = {
  initialListings: JobSummary[];
  initialHasMore: boolean;
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
  sort?: string;
  openOnly?: boolean;
};

export default function JobListingsFeed({
  initialListings,
  initialHasMore,
  minPrice,
  maxPrice,
  keyword,
  sort,
  openOnly,
}: Props) {
  const loadMore = useCallback(
    async (offset: number) => {
      const items = await fetchJobListings({
        minPrice,
        maxPrice,
        keyword,
        sort,
        limit: PAGE_SIZE,
        offset,
        openOnly,
      });
      return { items, hasMore: items.length === PAGE_SIZE };
    },
    [minPrice, maxPrice, keyword, sort, openOnly],
  );

  return (
    <InfiniteScrollFeed
      initialItems={initialListings}
      initialHasMore={initialHasMore}
      loadMore={loadMore}
      renderItem={(listing) => (
        <JobListingCard key={listing.id} listing={listing} />
      )}
    />
  );
}
