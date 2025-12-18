import Image from "next/image";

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

  const priceLabel = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(priceMonthly);

  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-gray-100">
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
      <div className="flex flex-col gap-3 px-5 py-5">
        <h2 className="text-lg font-semibold leading-6 text-gray-900">
          {title}
        </h2>
        <div className="flex items-center justify-between text-sm font-medium text-gray-700">
          <div className="flex items-center gap-1.5">
            <svg
              aria-hidden
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              stroke="currentColor"
              className="h-4 w-4 text-gray-500"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 20.25c4.833-4.5 7.25-8.39 7.25-11.67a7.25 7.25 0 1 0-14.5 0c0 3.28 2.417 7.17 7.25 11.67Z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 12a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
              />
            </svg>
            <span>{area}</span>
          </div>
          <span className="text-base font-semibold text-gray-900">
            {priceLabel} / 月
          </span>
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
            <svg
              aria-hidden
              xmlns="http://www.w3.org/2000/svg"
              fill={isLiked ? "currentColor" : "none"}
              viewBox="0 0 24 24"
              strokeWidth="1.6"
              stroke="currentColor"
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 21s-6.75-4.35-6.75-10.125A4.875 4.875 0 0 1 12 6a4.875 4.875 0 0 1 6.75 4.875C18.75 16.65 12 21 12 21Z"
              />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ListingCard;
