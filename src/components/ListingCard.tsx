import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, DollarSign } from "lucide-react";
import type { RentListing } from "@/lib/mock/rentListings";

type Props = {
  listing: RentListing;
};

const ListingCard = ({ listing }: Props) => {
  const {
    area,
    description,
    images,
    priceMonthly,
    currency,
    title,
    postedAt,
    isLiked,
  } = listing;

  // const priceLabel = new Intl.NumberFormat("en-CA", {
  //   style: "currency",
  //   currency,
  //   maximumFractionDigits: 0,
  // }).format(priceMonthly);

  return (
    <article className="overflow-hidden bg-white shadow-sm ring-1 ring-gray-100">
      <Link href="/rent/1/" className="block">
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
        <Link href="/rent/1/" className="block">
          <h2 className="text-lg font-semibold leading-6 text-gray-900">
            {title}
          </h2>
        </Link>
        <div className="grid grid-cols-2 gap-3 text-[13px] font-medium text-gray-700">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-base">
              <MapPin className="h-5 w-5 text-gray-400" />
              <span>{area}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-base">
              <DollarSign className="h-5 w-5 text-gray-400" />
              <span>{priceMonthly}</span>
            </div>
          </div>
        </div>
        <p className="text-sm leading-6 text-gray-700 line-clamp-3">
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

export default ListingCard;
