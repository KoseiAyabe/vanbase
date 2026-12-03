/**
 * Reads shared by the three categories. lib/{rent,job,market}.ts add their own columns
 * and map the rows to what their pages show.
 */

import { PUBLIC_POST_STATUSES, type PostCategory } from "@/config/posts";
import { getAvatarUrl } from "@/lib/avatarImage";
import { toPostgrestKeywordFilter, toPostgrestOrder } from "@/lib/formatters";
import { supabaseCount, supabaseFetch } from "@/lib/supabase/client";
import { AREA_VALUES } from "@/lib/translations";
import type { PostFeedRecord } from "@/lib/supabase/types";

export type ListingOptions = {
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
  sort?: string;
  limit?: number;
  offset?: number;
  openOnly?: boolean;
  // Stored area keys (downtown, kitsilano, ...); empty or missing means every area
  areas?: string[];
};

type SearchParams = { [key: string]: string | string[] | undefined };

function toPrice(value: string | string[] | undefined): number | undefined {
  const price = typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(price) && price >= 0 ? price : undefined;
}

// ?areas=downtown,kitsilano -> known area keys in the usual order
function toAreas(value: string | string[] | undefined): string[] | undefined {
  if (typeof value !== "string") return undefined;
  const picked = new Set(value.split(","));
  const areas = AREA_VALUES.filter((area) => picked.has(area));
  return areas.length > 0 ? areas : undefined;
}

/** The filters of a list page from its URL (?minPrice=&maxPrice=&q=&sort=&openOnly=true) */
export function parseListingSearchParams(params: SearchParams): ListingOptions {
  return {
    minPrice: toPrice(params.minPrice),
    maxPrice: toPrice(params.maxPrice),
    keyword: typeof params.q === "string" && params.q ? params.q : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    openOnly: params.openOnly === "true",
    areas: toAreas(params.areas),
  };
}

// Columns every list card needs; a category adds its own (the job subtitle, for example)
const LISTING_COLUMNS =
  "id,slug,title,status,area,money,description,created_at,post_images(path,sort_order)";

type QueryParams = Record<string, string | string[]>;

// Public posts only; RLS applies the same conditions
function publicPostFilters(category: PostCategory, now: Date): QueryParams {
  return {
    category: `eq.${category}`,
    is_hidden: "eq.false",
    status: `in.(${PUBLIC_POST_STATUSES.join(",")})`,
    expires_at: `gte.${now.toISOString()}`,
  };
}

/** PostgREST query for one page of a category's list (exported for tests) */
export function buildListingQuery(
  category: PostCategory,
  options: ListingOptions = {},
  extraColumns?: string,
  now: Date = new Date(),
): QueryParams {
  const query: QueryParams = {
    select: extraColumns
      ? `${LISTING_COLUMNS},${extraColumns}`
      : LISTING_COLUMNS,
    ...publicPostFilters(category, now),
    order: toPostgrestOrder(options.sort),
  };

  if (options.openOnly) query.status = "eq.open";
  if (options.limit != null) query.limit = String(options.limit);
  if (options.offset != null) query.offset = String(options.offset);

  const money = [
    ...(options.minPrice != null ? [`gte.${options.minPrice}`] : []),
    ...(options.maxPrice != null ? [`lte.${options.maxPrice}`] : []),
  ];
  if (money.length > 0) query.money = money;

  if (options.keyword) query.or = toPostgrestKeywordFilter(options.keyword);
  if (options.areas?.length) query.area = `in.(${options.areas.join(",")})`;

  return query;
}

/** One page of a category's public posts, from the posts_feed view */
export function fetchListingRecords(
  category: PostCategory,
  options?: ListingOptions,
  extraColumns?: string,
): Promise<PostFeedRecord[]> {
  return supabaseFetch<PostFeedRecord[]>(
    "posts_feed",
    buildListingQuery(category, options, extraColumns),
  );
}

/** How many public posts of a category match the filters (the "N件" line above the list) */
export function countListings(
  category: PostCategory,
  options: ListingOptions = {},
): Promise<number> {
  const query = buildListingQuery(category, {
    ...options,
    limit: undefined,
    offset: undefined,
  });
  return supabaseCount("posts_feed", {
    ...query,
    select: "id",
    order: undefined,
  });
}

/** A public post with its images and the given columns of its details table */
export async function fetchPostRecord<T>(
  category: PostCategory,
  slug: string,
  detailsSelect: string,
): Promise<T | null> {
  const records = await supabaseFetch<T[]>("posts", {
    select: `id,slug,title,area,money,description,created_at,expires_at,status,is_hidden,created_by,post_images(path,sort_order),${detailsSelect}`,
    slug: `eq.${slug}`,
    ...publicPostFilters(category, new Date()),
    limit: "1",
  });
  return records[0] ?? null;
}

export type PostedBy = {
  username: string;
  avatarUrl: string | null;
};

const UNKNOWN_POSTER: PostedBy = { username: "不明", avatarUrl: null };

/** Username and avatar of the user who posted; "不明" when the profile cannot be read */
export async function fetchPostedBy(userId: string | null): Promise<PostedBy> {
  if (!userId) return UNKNOWN_POSTER;

  try {
    const [profile] = await supabaseFetch<
      {
        username: string | null;
        avatar_url: string | null;
        updated_at: string;
      }[]
    >("profiles", {
      select: "username,avatar_url,updated_at",
      id: `eq.${userId}`,
      limit: "1",
    });
    if (!profile) return UNKNOWN_POSTER;
    return {
      username: profile.username || UNKNOWN_POSTER.username,
      avatarUrl: profile.avatar_url
        ? getAvatarUrl(profile.avatar_url, profile.updated_at)
        : null,
    };
  } catch {
    return UNKNOWN_POSTER;
  }
}
