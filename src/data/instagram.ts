import { img } from "@/lib/design";

export type ServiceInstagram = {
  heading: string;
  headingAccent: string;
  body: string;
  videos: string[];
  showProfileLink?: boolean;
};

/** One tile in the homepage Instagram grid (shape mirrors the Instagram API media fields we use). */
export type InstagramPost = {
  id: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  /** Image URL, or the video file for VIDEO posts. */
  mediaUrl: string;
  /** Poster frame for VIDEO posts. */
  thumbnailUrl?: string;
  permalink: string;
  caption?: string;
};

/** Client's Instagram profile (confirmed). */
export const instagramProfile = {
  handle: "naturalwunderz",
  url: "https://www.instagram.com/naturalwunderz/",
};

/** How many posts the homepage grid shows. */
export const INSTAGRAM_POST_COUNT = 5;

/**
 * Shown until INSTAGRAM_ACCESS_TOKEN is set (or if the API call fails),
 * so the section never renders empty.
 */
export const fallbackInstagramPosts: InstagramPost[] = [
  { id: "f1", mediaType: "IMAGE", mediaUrl: img("skin-care.jpg"), permalink: instagramProfile.url, caption: "Skin care" },
  { id: "f2", mediaType: "IMAGE", mediaUrl: img("hair-care.jpeg"), permalink: instagramProfile.url, caption: "Hair care" },
  { id: "f3", mediaType: "IMAGE", mediaUrl: img("body-care.jpg"), permalink: instagramProfile.url, caption: "Body care" },
  { id: "f4", mediaType: "IMAGE", mediaUrl: img("men-care.jpg"), permalink: instagramProfile.url, caption: "Men's care" },
  { id: "f5", mediaType: "IMAGE", mediaUrl: img("baby-care.jpg"), permalink: instagramProfile.url, caption: "Baby care" },
];
