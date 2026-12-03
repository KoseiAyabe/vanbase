"use client";

import { DollarSign, MapPin } from "lucide-react";
import type { MarketSummary } from "@/lib/market";
import ListingCard, { type ListingCardOptions } from "@/components/ListingCard";
import { getStatusBadge } from "@/lib/postStatus";

type Props = ListingCardOptions & {
  listing: MarketSummary;
};

const MarketListingCard = ({ listing, statusBadge, ...options }: Props) => {
  const renderMetadata = (market: MarketSummary) => (
    <div className="grid grid-cols-2 gap-3 text-[13px] font-medium text-gray-700">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-lg">
          <DollarSign className="h-5 w-5 text-gray-400" />
          <span>{market.priceLabel}</span>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-lg">
          <MapPin className="h-5 w-5 text-gray-400" />
          <span>{market.area}</span>
        </div>
      </div>
    </div>
  );

  return (
    <ListingCard
      listing={listing}
      basePath="market"
      {...options}
      statusBadge={statusBadge ?? getStatusBadge(listing.status, "market")}
      renderMetadata={renderMetadata}
    />
  );
};

export default MarketListingCard;
