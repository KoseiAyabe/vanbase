import { cache } from "react";
import type { PostStatus } from "@/config/posts";
import {
  formatCurrency,
  formatDateTime,
  formatPriceAmount,
} from "@/lib/formatters";
import { getImageUrls, getListingImage } from "@/lib/postImages";
import {
  fetchListingRecords,
  fetchPostedBy,
  fetchPostRecord,
  type ListingOptions,
  type PostedBy,
} from "@/lib/posts";
import type { MarketPostRecord, PostFeedRecord } from "@/lib/supabase/types";
import {
  convertAreaToJapanese,
  convertMarketConditionToJapanese,
} from "@/lib/translations";

export type MarketSummary = {
  id: string;
  slug: string;
  title: string;
  status: PostStatus;
  priceLabel: string;
  area: string;
  description: string;
  postedAt: string;
  imageUrl: string;
};

export type MarketDetail = {
  id: string;
  slug: string;
  title: string;
  status: PostStatus;
  area: string;
  priceLabel: string;
  description: string;
  postedAt: string;
  postedBy: PostedBy;
  galleryImages: string[];
  marketDetails: {
    condition: string;
    handoffMethod: string;
    extraNote: string;
  };
  contact: {
    email: string;
    phone: string;
    lineId: string;
  };
};

const DETAILS_SELECT =
  "market_details(condition,handoff_method,extra_note,contact_email,contact_phone,contact_line_id)";

const FREE_LABEL = "無料";

/** A posts_feed row as a card shows it (also used by the My Page lists) */
export function toMarketSummary(record: PostFeedRecord): MarketSummary {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status,
    priceLabel:
      record.money === 0 ? FREE_LABEL : formatPriceAmount(record.money),
    area: convertAreaToJapanese(record.area),
    description: record.description,
    postedAt: formatDateTime(record.created_at),
    imageUrl: getListingImage(record.post_images, "market"),
  };
}

function mapToDetail(
  record: MarketPostRecord,
  postedBy: PostedBy,
): MarketDetail {
  const details = record.market_details;

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status,
    area: convertAreaToJapanese(record.area),
    priceLabel: record.money === 0 ? FREE_LABEL : formatCurrency(record.money),
    description: record.description,
    postedAt: record.created_at,
    postedBy,
    galleryImages: getImageUrls(record.post_images, "market"),
    marketDetails: {
      condition: details?.condition
        ? convertMarketConditionToJapanese(details.condition)
        : "未設定",
      handoffMethod: details?.handoff_method ?? "未設定",
      extraNote: details?.extra_note ?? "",
    },
    contact: {
      email: details?.contact_email ?? "",
      phone: details?.contact_phone ?? "",
      lineId: details?.contact_line_id ?? "",
    },
  };
}

export async function fetchMarketListings(
  options?: ListingOptions,
): Promise<MarketSummary[]> {
  const records = await fetchListingRecords("market", options);
  return records.map(toMarketSummary);
}

// cache(): generateMetadata and the page share one request per render
export const fetchMarketDetail = cache(
  async (slug: string): Promise<MarketDetail | null> => {
    const record = await fetchPostRecord<MarketPostRecord>(
      "market",
      slug,
      DETAILS_SELECT,
    );
    if (!record) return null;
    return mapToDetail(record, await fetchPostedBy(record.created_by));
  },
);
