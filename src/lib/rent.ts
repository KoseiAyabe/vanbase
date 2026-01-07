import { supabaseFetch } from "./supabase/client";
import type { PostImage, RentPostRecord } from "./supabase/types";
import {
  convertMoveInConditionsToJapanese,
  convertAmenitiesToJapanese,
} from "./rentTranslations";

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
  galleryImages: string[];
  rentDetails: {
    roomType: string;
    address: string;
    access: string;
    earliestMoveIn: string;
    deposit: number | null;
    moveInConditions: string[];
    amenities: string[];
    extraNote: string;
  };
  contact: {
    email: string;
    phone: string;
    lineId: string;
  };
};

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80";

const datetimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
});

const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
});

function formatDateTime(value: string) {
  return datetimeFormatter.format(new Date(value));
}

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

function ensureStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((entry): entry is string => typeof entry === "string");
}

function sortImages(images?: PostImage[] | null) {
  if (!images) {
    return [];
  }

  return [...images].sort((a, b) => {
    const orderA = a.sort_order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.sort_order ?? Number.MAX_SAFE_INTEGER;

    return orderA - orderB;
  });
}

function getImageUrls(images?: PostImage[] | null) {
  const sorted = sortImages(images);

  if (sorted.length === 0) {
    return [PLACEHOLDER_IMAGE];
  }

  return sorted.map((image) => image.path || PLACEHOLDER_IMAGE);
}

function mapToSummary(record: RentPostRecord): RentSummary {
  const imageUrl = getImageUrls(record.post_images)[0];

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    area: record.area,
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
    area: record.area,
    priceMonthly: record.money,
    currency: "CAD",
    description: record.description,
    postedAt: record.created_at, // ISO文字列をそのまま保持
    galleryImages,
    rentDetails: {
      roomType: rentDetails?.room_type ?? "未設定",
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
      extraNote: rentDetails?.extra_note ?? "",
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
      "id,slug,title,area,money,description,created_at,expires_at,status,is_hidden,post_images(path,sort_order)",
    category: "eq.rent",
    is_hidden: "eq.false",
    status: "eq.open",
    expires_at: `gte.${new Date().toISOString()}`,
    order: "created_at.desc",
  };

  const records = await supabaseFetch<RentPostRecord[]>("posts", params);

  return records.map(mapToSummary);
}

export async function fetchRentDetail(
  slug: string,
): Promise<RentDetail | null> {
  const params = {
    select:
      "id,slug,title,area,money,description,created_at,expires_at,status,is_hidden,post_images(path,sort_order),rent_details(room_type,address_rough,access,deposit,available_from,move_in_conditions,amenities,extra_note,contact_email,contact_phone,contact_line_id)",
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

  return mapToDetail(record);
}