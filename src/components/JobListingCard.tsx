"use client";

import { Clock4, DollarSign, MapPin } from "lucide-react";
import { formatWageAmount } from "@/lib/formatters";
import type { JobSummary } from "@/lib/job";
import ListingCard, { type ListingCardOptions } from "@/components/ListingCard";
import { getStatusBadge } from "@/lib/postStatus";

type Props = ListingCardOptions & {
  listing: JobSummary;
};

const JobListingCard = ({ listing, statusBadge, ...options }: Props) => {
  const renderMetadata = (job: JobSummary) => (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 text-[13px] font-medium text-gray-700">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-lg">
            <MapPin className="h-5 w-5 text-gray-400" />
            <span>{job.area}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-lg">
            <DollarSign className="h-5 w-5 text-gray-400" />
            <span>{formatWageAmount(job.money)}</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-1 text-[13px] font-medium text-gray-700">
        <div className="flex items-center gap-1.5 text-lg">
          <Clock4 className="h-5 w-5 text-gray-400" />
          <span>{job.workingHours}</span>
        </div>
      </div>
    </div>
  );

  const renderDescription = (job: JobSummary) => (
    <div className="flex flex-col gap-2">
      <p className="line-clamp-4 text-sm leading-6 whitespace-pre-line text-gray-700">
        {job.description}
      </p>
    </div>
  );

  return (
    <ListingCard
      listing={listing}
      basePath="job"
      {...options}
      statusBadge={statusBadge ?? getStatusBadge(listing.status, "job")}
      renderMetadata={renderMetadata}
      renderDescription={renderDescription}
    />
  );
};

export default JobListingCard;
