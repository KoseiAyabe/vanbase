"use client";

import InfiniteScrollFeed from "@/components/InfiniteScrollFeed";
import RentListingCard from "@/components/RentListingCard";
import { LISTING_PAGE_SIZE } from "@/config/posts";
import { fetchRentListings, type RentSummary } from "@/lib/rent";
import type { ListingOptions } from "@/lib/posts";

type Props = {
  initialListings: RentSummary[];
  filters: ListingOptions;
};

// The first page comes from the server; later pages load in the browser as the user scrolls
export default function RentListingsFeed({ initialListings, filters }: Props) {
  const loadMore = async (offset: number) => {
    const items = await fetchRentListings({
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
      renderItem={(listing) => (
        <RentListingCard
          key={listing.id}
          listing={listing}
          eager={listing.id === initialListings[0]?.id}
        />
      )}
    />
  );
}
