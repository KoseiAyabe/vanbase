// Public Supabase Storage bucket for post photos (posts/<post id>/…) and avatars (avatars/<user id>.<ext>)
export const STORAGE_BUCKET = "vanbase-beta";

export const MAX_POST_IMAGES = 5;

// Post photos are cropped to the 4:3 frame that cards and the carousel show (aspect-[4/3])
export const POST_IMAGE_ASPECT_RATIO = 4 / 3;

// Cropped photos are shrunk to this longest side: cards show them at most 600px wide,
// so this covers high-density screens, and avatars appear at most 128px wide
export const POST_IMAGE_MAX_SIDE = 1600;
export const AVATAR_MAX_SIDE = 512;

// Limit for a cropped image, checked in the browser; the bucket itself accepts up to 5 MB
export const MAX_IMAGE_FILE_SIZE_MB = 2;
export const MAX_IMAGE_FILE_SIZE = MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024;

export const AVATAR_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
