import { supabaseFetch } from "./supabase/client";
import type { JobPostRecord, PostFeedRecord } from "./supabase/types";
import { getImageUrls, getListingImage } from "./postImages";
import {
  convertBenefitsToJapanese,
  convertAreaToJapanese,
  convertWorkTypeToJapanese,
} from "./translations";
import { formatDateTime, ensureStringArray } from "./formatters";

export type JobSummary = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  area: string;
  money: number;
  workingHours: string;
  description: string;
  postedAt: string;
  imageUrl: string;
  isLiked: boolean;
};

export type JobDetail = {
  id: string;
  slug: string;
  title: string;
  area: string;
  money: number;
  currency: string;
  description: string;
  postedAt: string;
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

function mapToSummary(record: PostFeedRecord): JobSummary {
  const imageUrl = getListingImage(record);

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    subtitle: record.subtitle ?? "未設定",
    area: convertAreaToJapanese(record.area),
    money: record.money,
    workingHours: record.work_hours
      ? convertWorkTypeToJapanese(record.work_hours)
      : "要確認",
    description: record.description,
    postedAt: formatDateTime(record.created_at),
    imageUrl,
    isLiked: false,
  };
}

function mapToDetail(record: JobPostRecord): JobDetail {
  const jobDetails = record.job_details;
  const galleryImages = getImageUrls(record.post_images);

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    area: convertAreaToJapanese(record.area),
    money: record.money,
    currency: "CAD",
    description: record.description,
    postedAt: record.created_at,
    galleryImages,
    jobDetails: {
      storeName: jobDetails?.store_name ?? "未設定",
      address: jobDetails?.address ?? "未設定",
      access: jobDetails?.access ?? "未設定",
      workHours: jobDetails?.work_hours
        ? convertWorkTypeToJapanese(jobDetails.work_hours)
        : "要確認",
      requirements: jobDetails?.requirements ?? "",
      startTiming: jobDetails?.start_timing ?? "未設定",
      benefits: convertBenefitsToJapanese(
        ensureStringArray(jobDetails?.benefits)
      ),
      extraNote: jobDetails?.extra_note ?? "",
    },
    contact: {
      email: jobDetails?.contact_email ?? "",
      phone: jobDetails?.contact_phone ?? "",
      lineId: jobDetails?.contact_line_id ?? "",
    },
  };
}

export async function fetchJobListings(): Promise<JobSummary[]> {
  const params = {
    select:
      "id,slug,title,area,money,description,created_at,subtitle,work_hours,post_images(path,sort_order)",
    category: "eq.job",
    is_hidden: "eq.false",
    status: "eq.open",
    expires_at: `gte.${new Date().toISOString()}`,
    order: "created_at.desc",
  };

  const records = await supabaseFetch<PostFeedRecord[]>("posts_feed", params);

  return records.map(mapToSummary);
}

export async function fetchJobDetail(
  slug: string,
): Promise<JobDetail | null> {
  const params = {
    select:
      "id,slug,title,area,money,description,created_at,expires_at,status,is_hidden,post_images(path,sort_order),job_details(store_name,address,access,work_hours,requirements,start_timing,benefits,extra_note,contact_email,contact_phone,contact_line_id)",
    slug: `eq.${slug}`,
    category: "eq.job",
    is_hidden: "eq.false",
    status: "eq.open",
    expires_at: `gte.${new Date().toISOString()}`,
    limit: "1",
  };

  const records = await supabaseFetch<JobPostRecord[]>("posts", params);
  const record = records[0];

  if (!record) {
    return null;
  }

  return mapToDetail(record);
}
