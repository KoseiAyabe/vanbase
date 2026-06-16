import { supabaseFetch } from "./supabase/client";
import type { PostFeedRecord, RentPostRecord } from "./supabase/types";
import { getImageUrls, getListingImage } from "./postImages";
import {
  convertAreaToJapanese,
  convertMoveInConditionsToJapanese,
  convertAmenitiesToJapanese,
  convertRoomTypeToJapanese,
} from "./translations";
import { formatDateTime, ensureStringArray, toPostgrestOrder } from "./formatters";

export type RentSummary = {
  id: string;
  slug: string;
  title: string;
  status: string;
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
  status: string;
  area: string;
  priceMonthly: number;
  currency: string;
  description: string;
  postedAt: string;
  postedBy: string;
  postedByAvatarUrl: string | null;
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
    status: record.status ?? "open",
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
    status: record.status ?? "open",
    area: convertAreaToJapanese(record.area),
    priceMonthly: record.money,
    currency: "CAD",
    description: record.description,
    postedAt: record.created_at,
    postedBy: record.created_by,
    postedByAvatarUrl: null,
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

export async function fetchRentListings(options?: {
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
  sort?: string;
  limit?: number;
  offset?: number;
  openOnly?: boolean;
}): Promise<RentSummary[]> {
  const moneyFilters: string[] = [];
  if (options?.minPrice != null) moneyFilters.push(`gte.${options.minPrice}`);
  if (options?.maxPrice != null) moneyFilters.push(`lte.${options.maxPrice}`);

  const params: Record<string, string | string[]> = {
    select:
      "id,slug,title,status,area,money,description,created_at,post_images(path,sort_order)",
    category: "eq.rent",
    is_hidden: "eq.false",
    status: options?.openOnly ? "eq.open" : "in.(open,closed)",
    expires_at: `gte.${new Date().toISOString()}`,
    order: toPostgrestOrder(options?.sort),
  };

  if (options?.limit != null) params.limit = options.limit.toString();
  if (options?.offset != null) params.offset = options.offset.toString();

  if (moneyFilters.length > 0) {
    params.money = moneyFilters.length === 1 ? moneyFilters[0] : moneyFilters;
  }

  if (options?.keyword) {
    const escaped = options.keyword.replace(/[%_]/g, "\\$&");
    params.or = `(title.ilike.*${escaped}*,description.ilike.*${escaped}*)`;
  }

  const records = await supabaseFetch<PostFeedRecord[]>("posts_feed", params);

  return records.map(mapToSummary);
}

async function resolvePostedBy(
  userId: string | null,
): Promise<{ username: string; avatarUrl: string | null }> {
  if (!userId) return { username: "不明", avatarUrl: null };

  try {
    const profiles = await supabaseFetch<{ username: string; avatar_url: string | null }[]>("profiles", {
      select: "username,avatar_url",
      id: `eq.${userId}`,
      limit: "1",
    });
    const p = profiles[0];
    return {
      username: p?.username || "不明",
      avatarUrl: p?.avatar_url || null,
    };
  } catch {
    return { username: "不明", avatarUrl: null };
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
    status: "in.(open,closed)",
    expires_at: `gte.${new Date().toISOString()}`,
    limit: "1",
  };

  const records = await supabaseFetch<RentPostRecord[]>("posts", params);
  const record = records[0];

  if (!record) {
    return null;
  }

  const detail = mapToDetail(record);
  const poster = await resolvePostedBy(record.created_by);
  detail.postedBy = poster.username;
  detail.postedByAvatarUrl = poster.avatarUrl;
  return detail;
}