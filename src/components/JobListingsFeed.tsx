"use client";

import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import JobListingCard from "@/components/JobListingCard";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import { fetchJobListings, type JobSummary } from "@/lib/job";
import type { ListingOptions } from "@/lib/posts";

type Props = {
  initialListings: JobSummary[];
  filters: ListingOptions;
  // Number of matching posts, when the count could be loaded
  total?: number;
};

// The first page comes from the server; later pages load in the browser as the user scrolls
export default function JobListingsFeed({
  initialListings,
  filters,
  total,
}: Props) {
  const loadMore = async (offset: number) => {
    const items = await fetchJobListings({
      ...filters,
      limit: LISTING_PAGE_SIZE,
      offset,
    });
    return { items, hasMore: items.length === LISTING_PAGE_SIZE };
  };

  return (
    <InfiniteScrollFeed
      initialItems={initialListings}
      initialHasMore={initialListings.length === LISTING_PAGE_SIZE}
      loadMore={loadMore}
      total={total}
      renderItem={(listing) => (
        <JobListingCard
          key={listing.id}
          listing={listing}
          eager={listing.id === initialListings[0]?.id}
        />
      )}
    />
  );
}
