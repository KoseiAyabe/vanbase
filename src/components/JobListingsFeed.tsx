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
};

export default function JobListingsFeed({
  initialListings,
  initialHasMore,
  minPrice,
  maxPrice,
  keyword,
  sort,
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
      });
      return { items, hasMore: items.length === PAGE_SIZE };
    },
    [minPrice, maxPrice, keyword, sort],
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
