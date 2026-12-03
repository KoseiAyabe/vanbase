import { cache } from "react";
import type { PostStatus } from "@/config/posts";
import { ensureStringArray, formatDateTime } from "@/lib/formatters";
import { getImageUrls, getListingImage } from "@/lib/postImages";
import {
  fetchListingRecords,
  fetchPostedBy,
  fetchPostRecord,
  type ListingOptions,
  type PostedBy,
} from "@/lib/posts";
import type { PostFeedRecord, RentPostRecord } from "@/lib/supabase/types";
import {
  convertAmenitiesToJapanese,
  convertAreaToJapanese,
  convertMoveInConditionsToJapanese,
  convertRoomTypeToJapanese,
} from "@/lib/translations";

export type RentSummary = {
  id: string;
  slug: string;
  title: string;
  status: PostStatus;
  area: string;
  priceMonthly: number;
  description: string;
  postedAt: string;
  imageUrl: string;
};

export type RentDetail = {
  id: string;
  slug: string;
  title: string;
  status: PostStatus;
  area: string;
  priceMonthly: number;
  description: string;
  postedAt: string;
  postedBy: PostedBy;
  galleryImages: string[];
  rentDetails: {
    roomType: string;
    address: string;
    access: string;
    earliestMoveIn: string;
    deposit: number | null;
    moveInConditions: string[];
    amenities: string[];
  };
  contact: {
    email: string;
    phone: string;
    lineId: string;
  };
};

const DETAILS_SELECT =
  "rent_details(room_type,address_rough,access,deposit,available_from,move_in_conditions,amenities,contact_email,contact_phone,contact_line_id)";

/** A posts_feed row as a card shows it (also used by the My Page lists) */
export function toRentSummary(record: PostFeedRecord): RentSummary {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status,
    area: convertAreaToJapanese(record.area),
    priceMonthly: record.money,
    description: record.description,
    postedAt: formatDateTime(record.created_at),
    imageUrl: getListingImage(record.post_images, "rent"),
  };
}

function mapToDetail(record: RentPostRecord, postedBy: PostedBy): RentDetail {
  const details = record.rent_details;

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status,
    area: convertAreaToJapanese(record.area),
    priceMonthly: record.money,
    description: record.description,
    postedAt: record.created_at,
    postedBy,
    galleryImages: getImageUrls(record.post_images, "rent"),
    rentDetails: {
      roomType: convertRoomTypeToJapanese(details?.room_type ?? "未設定"),
      address: details?.address_rough ?? "未設定",
      access: details?.access ?? "未設定",
      // A stored calendar date; the page formats it
      earliestMoveIn: details?.available_from ?? "要確認",
      deposit: details?.deposit ?? null,
      moveInConditions: convertMoveInConditionsToJapanese(
        ensureStringArray(details?.move_in_conditions),
      ),
      amenities: convertAmenitiesToJapanese(
        ensureStringArray(details?.amenities),
      ),
    },
    contact: {
      email: details?.contact_email ?? "",
      phone: details?.contact_phone ?? "",
      lineId: details?.contact_line_id ?? "",
    },
  };
}

export async function fetchRentListings(
  options?: ListingOptions,
): Promise<RentSummary[]> {
  const records = await fetchListingRecords("rent", options);
  return records.map(toRentSummary);
}

// cache(): generateMetadata and the page share one request per render
export const fetchRentDetail = cache(
  async (slug: string): Promise<RentDetail | null> => {
    const record = await fetchPostRecord<RentPostRecord>(
      "rent",
      slug,
      DETAILS_SELECT,
    );
    if (!record) return null;
    return mapToDetail(record, await fetchPostedBy(record.created_by));
  },
);
