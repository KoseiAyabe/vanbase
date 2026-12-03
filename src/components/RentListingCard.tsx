"use client";

import { DollarSign, MapPin } from "lucide-react";
import type { RentSummary } from "@/lib/rent";
import ExpandableText from "@/components/ExpandableText";
import ListingCard, { type ListingCardOptions } from "@/components/ListingCard";
import { formatPriceAmount } from "@/lib/formatters";
import { getStatusBadge } from "@/lib/postStatus";

type Props = ListingCardOptions & {
  listing: RentSummary;
};

const RentListingCard = ({ listing, statusBadge, ...options }: Props) => {
  const renderMetadata = (rent: RentSummary) => (
    <div className="grid grid-cols-2 gap-3 text-[13px] font-medium text-gray-700">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-lg">
          <MapPin className="h-5 w-5 text-gray-400" />
          <span>{rent.area}</span>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-lg">
          <DollarSign className="h-5 w-5 text-gray-400" />
          <span>{formatPriceAmount(rent.priceMonthly)}</span>
        </div>
      </div>
    </div>
  );

  const renderDescription = (rent: RentSummary) => (
    <div className="text-sm">
      <ExpandableText
        text={rent.description}
        maxLength={100}
        showToggle={false}
      />
    </div>
  );

  return (
    <ListingCard
      listing={listing}
      basePath="rent"
      {...options}
      statusBadge={statusBadge ?? getStatusBadge(listing.status, "rent")}
      renderMetadata={renderMetadata}
      renderDescription={renderDescription}
    />
  );
};

export default RentListingCard;
