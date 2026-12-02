// Public Supabase Storage bucket for post photos (posts/<post id>/…) and avatars (avatars/<user id>.<ext>)
export const STORAGE_BUCKET = "vanbase-beta";

export const MAX_POST_IMAGES = 5;

// Per-image limit checked in the browser; the bucket itself accepts up to 5 MB
export const MAX_IMAGE_FILE_SIZE_MB = 2;
export const MAX_IMAGE_FILE_SIZE = MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024;

export const AVATAR_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
