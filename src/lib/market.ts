import { supabaseFetch } from "./supabase/client";
import type { MarketPostRecord, PostFeedRecord } from "./supabase/types";
import { getImageUrls, getListingImage } from "./postImages";
import { formatDateTime, formatCurrency, toPostgrestOrder } from "./formatters";
import {
  convertAreaToJapanese,
  convertMarketConditionToJapanese,
} from "./translations";

export type MarketSummary = {
  id: string;
  slug: string;
  title: string;
  status: string;
  priceLabel: string;
  area: string;
  description: string;
  postedAt: string;
  imageUrl: string;
  isLiked: boolean;
};

export type MarketDetail = {
  id: string;
  slug: string;
  title: string;
  status: string;
  area: string;
  priceLabel: string;
  currency: string;
  description: string;
  postedAt: string;
  postedBy: string;
  postedByAvatarUrl: string | null;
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

function mapToSummary(record: PostFeedRecord): MarketSummary {
  const imageUrl = getListingImage(record);
  const priceLabel =
    record.money === 0
      ? "無料"
      : record.money.toString().includes(".");

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status ?? "open",
    priceLabel: record.money === 0 ? "無料" : record.money.toString(),
    area: convertAreaToJapanese(record.area),
    description: record.description,
    postedAt: formatDateTime(record.created_at),
    imageUrl,
    isLiked: false,
  };
}

function mapToDetail(record: MarketPostRecord): MarketDetail {
  const marketDetails = record.market_details;
  const galleryImages = getImageUrls(record.post_images);

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status ?? "open",
    area: convertAreaToJapanese(record.area),
    priceLabel: record.money === 0 ? "無料" : formatCurrency(record.money),
    currency: "CAD",
    description: record.description,
    postedAt: record.created_at,
    postedBy: "", // resolved after mapping
    postedByAvatarUrl: null,
    galleryImages,
    marketDetails: {
      condition: marketDetails?.condition
        ? convertMarketConditionToJapanese(marketDetails.condition)
        : "未設定",
      handoffMethod: marketDetails?.handoff_method ?? "未設定",
      extraNote: marketDetails?.extra_note ?? "",
    },
    contact: {
      email: marketDetails?.contact_email ?? "",
      phone: marketDetails?.contact_phone ?? "",
      lineId: marketDetails?.contact_line_id ?? "",
    },
  };
}

export async function fetchMarketListings(options?: {
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
  sort?: string;
  limit?: number;
  offset?: number;
  openOnly?: boolean;
}): Promise<MarketSummary[]> {
  const moneyFilters: string[] = [];
  if (options?.minPrice != null) moneyFilters.push(`gte.${options.minPrice}`);
  if (options?.maxPrice != null) moneyFilters.push(`lte.${options.maxPrice}`);

  const params: Record<string, string | string[]> = {
    select:
      "id,slug,title,status,area,money,description,created_at,post_images(path,sort_order)",
    category: "eq.market",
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

export async function fetchMarketDetail(
  slug: string,
): Promise<MarketDetail | null> {
  const params = {
    select:
      "id,slug,title,area,money,description,created_at,expires_at,status,is_hidden,created_by,post_images(path,sort_order),market_details(condition,handoff_method,extra_note,contact_email,contact_phone,contact_line_id)",
    slug: `eq.${slug}`,
    category: "eq.market",
    is_hidden: "eq.false",
    status: "in.(open,closed)",
    expires_at: `gte.${new Date().toISOString()}`,
    limit: "1",
  };

  const records = await supabaseFetch<MarketPostRecord[]>("posts", params);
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
