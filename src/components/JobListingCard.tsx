import Image from "next/image";
import Link from "next/link";
import { Clock4, Heart, MapPin, DollarSign } from "lucide-react";
import type { JobListing } from "@/lib/mock/jobListings";

type Props = {
  listing: JobListing;
};

const JobListingCard = ({ listing }: Props) => {
  const {
    area,
    description,
    hourlyRate,
    images,
    isLiked,
    postedAt,
    subtitle,
    title,
    workingHours,
  } = listing;

  return (
    <article className="overflow-hidden bg-white shadow-sm ring-1 ring-gray-100">
      <Link href="/job/1/" className="block">
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={images[0]}
            alt={`${title}の写真`}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 600px"
            priority
          />
        </div>
      </Link>
      <div className="flex flex-col gap-3 px-5 py-5">
        <Link href="/job/1/" className="block">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold leading-6 text-gray-900">
              {title}
            </h2>
            <p className="text-sm font-medium text-gray-500">{subtitle}</p>
          </div>
        </Link>
        <div className="grid grid-cols-3 gap-3 text-[13px] font-medium text-gray-700">
          <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.2 text-base">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span>{area}</span>
              </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.2 text-base">
              <DollarSign className="h-4 w-4 text-gray-400" />
              <span>{hourlyRate}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.2 text-base">
              <Clock4 className="h-4 w-4 text-gray-400" />
              <span>{workingHours}</span>
            </div>
          </div>
          
          {/* <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              エリア
            </span>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span>{area}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              時給
            </span>
            <span className="text-base font-semibold text-gray-900">
              {hourlyRate}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              勤務時間
            </span>
            <div className="flex items-center gap-1.5">
              <Clock4 className="h-4 w-4 text-gray-400" />
              <span>{workingHours}</span>
            </div>
          </div> */}
        </div>
        <p className="text-sm leading-6 text-gray-700 whitespace-pre-line line-clamp-4">
          {description}
        </p>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{postedAt}</span>
          <button
            type="button"
            aria-label="お気に入りに追加"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition hover:text-[var(--accent-strong)] ${
              isLiked ? "text-[var(--accent-strong)]" : "text-gray-400"
            }`}
          >
            <Heart className="h-5 w-5 text-gray-400" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default JobListingCard;