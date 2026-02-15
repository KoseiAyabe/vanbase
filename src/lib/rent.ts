import { supabaseFetch } from "./supabase/client";
import type { PostFeedRecord, RentPostRecord } from "./supabase/types";
import { getImageUrls, getListingImage } from "./postImages";
import {
  convertAreaToJapanese,
  convertMoveInConditionsToJapanese,
  convertAmenitiesToJapanese,
  convertRoomTypeToJapanese,
} from "./translations";
import { formatDateTime, ensureStringArray } from "./formatters";

export type RentSummary = {
  id: string;
  slug: string;
  title: string;
  area: string;
  priceMonthly: number;
  currency: string;
  description: string;
  postedAt: string;
  imageUrl: string;
};

export type RentDetail = {
  id: string;
  slug: string;
  title: string;
  area: string;
  priceMonthly: number;
  currency: string;
  description: string;
  postedAt: string;
  postedBy: string;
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

function mapToSummary(record: PostFeedRecord): RentSummary {
  const imageUrl = getListingImage(record);

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    area: convertAreaToJapanese(record.area),
    priceMonthly: record.money,
    currency: "CAD",
    description: record.description,
    postedAt: formatDateTime(record.created_at),
    imageUrl,
  };
}

function mapToDetail(record: RentPostRecord): RentDetail {
  const rentDetails = record.rent_details;
  const galleryImages = getImageUrls(record.post_images);

  const earliestMoveIn =
    rentDetails?.available_from != null
      ? rentDetails.available_from // ISO文字列をそのまま保持
      : "要確認";

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    area: convertAreaToJapanese(record.area),
    priceMonthly: record.money,
    currency: "CAD",
    description: record.description,
    postedAt: record.created_at,
    postedBy: record.created_by,
    galleryImages,
    rentDetails: {
      roomType: convertRoomTypeToJapanese(rentDetails?.room_type ?? "未設定"),
      address: rentDetails?.address_rough ?? "未設定",
      access: rentDetails?.access ?? "未設定",
      earliestMoveIn,
      deposit: rentDetails?.deposit ?? null,
      moveInConditions: convertMoveInConditionsToJapanese(
        ensureStringArray(rentDetails?.move_in_conditions)
      ),
      amenities: convertAmenitiesToJapanese(
        ensureStringArray(rentDetails?.amenities)
      ),
    },
    contact: {
      email: rentDetails?.contact_email ?? "",
      phone: rentDetails?.contact_phone ?? "",
      lineId: rentDetails?.contact_line_id ?? "",
    },
  };
}

export async function fetchRentListings(): Promise<RentSummary[]> {
  const params = {
    select:
      "id,slug,title,area,money,description,created_at,post_images(path,sort_order)",
    category: "eq.rent",
    is_hidden: "eq.false",
    status: "eq.open",
    expires_at: `gte.${new Date().toISOString()}`,
    order: "created_at.desc",
  };

  const records = await supabaseFetch<PostFeedRecord[]>("posts_feed", params);

  return records.map(mapToSummary);
}

async function resolveUsername(
  userId: string | null,
): Promise<string> {
  if (!userId) return "不明";

  try {
    const profiles = await supabaseFetch<{ username: string }[]>("profiles", {
      select: "username",
      id: `eq.${userId}`,
      limit: "1",
    });
    return profiles[0]?.username || "不明";
  } catch {
    return "不明";
  }
}

export async function fetchRentDetail(
  slug: string,
): Promise<RentDetail | null> {
  const params = {
    select:
      "id,slug,title,area,money,description,created_at,expires_at,status,is_hidden,created_by,post_images(path,sort_order),rent_details(room_type,address_rough,access,deposit,available_from,move_in_conditions,amenities,contact_email,contact_phone,contact_line_id)",
    slug: `eq.${slug}`,
    category: "eq.rent",
    is_hidden: "eq.false",
    status: "eq.open",
    expires_at: `gte.${new Date().toISOString()}`,
    limit: "1",
  };

  const records = await supabaseFetch<RentPostRecord[]>("posts", params);
  const record = records[0];

  if (!record) {
    return null;
  }

  const detail = mapToDetail(record);
  detail.postedBy = await resolveUsername(record.created_by);
  return detail;
}