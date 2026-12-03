// Categories and statuses match the post_category and post_status enums in the database
export const POST_CATEGORIES = ["rent", "job", "market"] as const;
export type PostCategory = (typeof POST_CATEGORIES)[number];

export const POST_STATUSES = ["open", "closed", "draft", "deleted"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

// Statuses anyone can see; RLS on posts allows the same set
export const PUBLIC_POST_STATUSES: readonly PostStatus[] = ["open", "closed"];

// A new post stays public for this many days (the posts.expires_at default in the database)
export const POST_EXPIRY_DAYS = 30;

// Posts per request in the public lists, including each infinite scroll batch
export const LISTING_PAGE_SIZE = 20;

// Posts per request in My Posts and Saved
export const MY_LIST_PAGE_SIZE = 10;
