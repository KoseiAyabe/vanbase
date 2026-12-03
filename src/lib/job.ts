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
import type { JobPostRecord, PostFeedRecord } from "@/lib/supabase/types";
import {
  convertAreaToJapanese,
  convertBenefitsToJapanese,
  convertWorkTypeToJapanese,
} from "@/lib/translations";

export type JobSummary = {
  id: string;
  slug: string;
  title: string;
  status: PostStatus;
  subtitle: string;
  area: string;
  money: number;
  workingHours: string;
  description: string;
  postedAt: string;
  imageUrl: string;
};

export type JobDetail = {
  id: string;
  slug: string;
  title: string;
  status: PostStatus;
  area: string;
  money: number;
  description: string;
  postedAt: string;
  postedBy: PostedBy;
  galleryImages: string[];
  jobDetails: {
    storeName: string;
    address: string;
    access: string;
    workHours: string;
    requirements: string;
    startTiming: string;
    benefits: string[];
    extraNote: string;
  };
  contact: {
    email: string;
    phone: string;
    lineId: string;
  };
};

// The store name (subtitle) and work type come from the posts_feed view
const LISTING_COLUMNS = "subtitle,work_hours";

const DETAILS_SELECT =
  "job_details(store_name,address,access,work_hours,requirements,start_timing,benefits,extra_note,contact_email,contact_phone,contact_line_id)";

/** A posts_feed row as a card shows it (also used by the My Page lists) */
export function toJobSummary(record: PostFeedRecord): JobSummary {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status,
    subtitle: record.subtitle ?? "未設定",
    area: convertAreaToJapanese(record.area),
    money: record.money,
    workingHours: record.work_hours
      ? convertWorkTypeToJapanese(record.work_hours)
      : "要確認",
    description: record.description,
    postedAt: formatDateTime(record.created_at),
    imageUrl: getListingImage(record.post_images, "job"),
  };
}

function mapToDetail(record: JobPostRecord, postedBy: PostedBy): JobDetail {
  const details = record.job_details;

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status,
    area: convertAreaToJapanese(record.area),
    money: record.money,
    description: record.description,
    postedAt: record.created_at,
    postedBy,
    galleryImages: getImageUrls(record.post_images, "job"),
    jobDetails: {
      storeName: details?.store_name ?? "未設定",
      address: details?.address ?? "未設定",
      access: details?.access ?? "未設定",
      workHours: details?.work_hours
        ? convertWorkTypeToJapanese(details.work_hours)
        : "要確認",
      requirements: details?.requirements ?? "",
      startTiming: details?.start_timing ?? "未設定",
      benefits: convertBenefitsToJapanese(ensureStringArray(details?.benefits)),
      extraNote: details?.extra_note ?? "",
    },
    contact: {
      email: details?.contact_email ?? "",
      phone: details?.contact_phone ?? "",
      lineId: details?.contact_line_id ?? "",
    },
  };
}

export async function fetchJobListings(
  options?: ListingOptions,
): Promise<JobSummary[]> {
  const records = await fetchListingRecords("job", options, LISTING_COLUMNS);
  return records.map(toJobSummary);
}

// cache(): generateMetadata and the page share one request per render
export const fetchJobDetail = cache(
  async (slug: string): Promise<JobDetail | null> => {
    const record = await fetchPostRecord<JobPostRecord>(
      "job",
      slug,
      DETAILS_SELECT,
    );
    if (!record) return null;
    return mapToDetail(record, await fetchPostedBy(record.created_by));
  },
);
