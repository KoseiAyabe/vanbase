"use client";

import JobListingCard from "@/components/JobListingCard";
import type { ListingCardOptions } from "@/components/ListingCard";
import MarketListingCard from "@/components/MarketListingCard";
import RentListingCard from "@/components/RentListingCard";
import { toJobSummary } from "@/lib/job";
import { toMarketSummary } from "@/lib/market";
import { toRentSummary } from "@/lib/rent";
import type { PostFeedRecord } from "@/lib/supabase/types";

type Props = ListingCardOptions & {
  record: PostFeedRecord;
};

// The category's card for a posts_feed row, for lists that mix categories (My Page)
export default function PostCard({ record, ...options }: Props) {
  switch (record.category) {
    case "rent":
      return <RentListingCard listing={toRentSummary(record)} {...options} />;
    case "job":
      return <JobListingCard listing={toJobSummary(record)} {...options} />;
    case "market":
      return (
        <MarketListingCard listing={toMarketSummary(record)} {...options} />
      );
  }
}
