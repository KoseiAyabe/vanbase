import type { Metadata } from "next";

const DESCRIPTION_LENGTH = 150;

/** Page title, description and share image of a detail page */
export function postMetadata(post: {
  title: string;
  description: string;
  galleryImages: string[];
}): Metadata {
  const description =
    post.description.length > DESCRIPTION_LENGTH
      ? `${post.description.slice(0, DESCRIPTION_LENGTH)}...`
      : post.description;

  return {
    title: `${post.title} | VanBase`,
    description,
    openGraph: {
      title: post.title,
      description,
      images: post.galleryImages.slice(0, 1),
    },
  };
}
