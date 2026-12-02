import type { PostCategory, PostStatus } from "@/config/posts";

// Rows as PostgREST returns them (see supabase/migrations for the tables)

export type Post = {
  id: string;
  category: PostCategory;
  slug: string;
  title: string;
  status: PostStatus;
  area: string;
  money: number;
  description: string;
  expires_at: string;
  is_hidden: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type PostImage = {
  id: string;
  post_id: string;
  sort_order: number | null;
  path: string;
  mime: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
  created_at: string;
};

export type RentDetails = {
  post_id: string;
  room_type: string;
  address_rough: string;
  access: string | null;
  deposit: number | null;
  available_from: string | null;
  move_in_conditions: string[] | null;
  amenities: string[] | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_line_id: string | null;
};

export type JobDetails = {
  post_id: string;
  store_name: string;
  address: string;
  access: string | null;
  work_hours: string;
  requirements: string | null;
  start_timing: string | null;
  benefits: string[] | null;
  extra_note: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_line_id: string | null;
};

export type MarketDetails = {
  post_id: string;
  condition: string;
  handoff_method: string;
  extra_note: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_line_id: string | null;
};

export type PostFeedRecord = {
  id: string;
  category: PostCategory;
  slug: string;
  title: string;
  area: string;
  money: number;
  description: string;
  created_at: string;
  status: PostStatus;
  is_hidden?: boolean;
  expires_at?: string;
  subtitle?: string | null;
  work_hours?: string | null;
  post_images?: Pick<PostImage, "path" | "sort_order">[] | null;
};

export type RentPostRecord = Post & {
  post_images?: PostImage[] | null;
  rent_details?: RentDetails | null;
};

export type JobPostRecord = Post & {
  post_images?: PostImage[] | null;
  job_details?: JobDetails | null;
};

export type MarketPostRecord = Post & {
  post_images?: PostImage[] | null;
  market_details?: MarketDetails | null;
};
