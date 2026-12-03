import type { Metadata } from "next";
import type { PostCategory } from "@/config/posts";
import { getPlaceholderImage } from "@/lib/postImages";

const SITE_NAME = "VanBase";
const DESCRIPTION_LENGTH = 150;

// The site's share card, used by every page that has no photo of its own
export const SITE_SHARE_IMAGE = {
  url: "/images/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "VanBase：バンクーバーの賃貸・仕事・売買",
};

/**
 * Page title, description and share card. A page that sets openGraph replaces the
 * root layout's openGraph as a whole, so the site name and image are set again here.
 */
export function pageMetadata({
  title,
  description,
  image,
}: {
  title: string;
  description: string;
  image?: string;
}): Metadata {
  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    openGraph: {
      siteName: SITE_NAME,
      title,
      description,
      images: [image ?? SITE_SHARE_IMAGE],
    },
  };
}

/** Metadata of a detail page: the post's first photo becomes the share image */
export function postMetadata(
  post: {
    title: string;
    description: string;
    galleryImages: string[];
  },
  category: PostCategory,
): Metadata {
  const description =
    post.description.length > DESCRIPTION_LENGTH
      ? `${post.description.slice(0, DESCRIPTION_LENGTH)}...`
      : post.description;
  const photo = post.galleryImages[0];

  return pageMetadata({
    title: post.title,
    description,
    // Posts without photos use the site image instead of the "no photo" drawing
    image: photo === getPlaceholderImage(category) ? undefined : photo,
  });
}
