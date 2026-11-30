import {
  INSTAGRAM_POST_COUNT,
  fallbackInstagramPosts,
  type InstagramPost,
} from "@/data/instagram";

type ApiMedia = {
  id: string;
  media_type: InstagramPost["mediaType"];
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  caption?: string;
};

const FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink";
/** Instagram media URLs are signed and expire, so refresh the feed hourly. */
const REVALIDATE_SECONDS = 60 * 60;

/**
 * Latest posts from the Instagram API (Instagram Login, Business/Creator account).
 * Runs on the server only, so the access token never reaches the browser.
 * Falls back to the static posts when no token is configured or the call fails.
 */
export async function getInstagramPosts(limit = INSTAGRAM_POST_COUNT): Promise<InstagramPost[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return fallbackInstagramPosts.slice(0, limit);

  try {
    const url = `https://graph.instagram.com/me/media?fields=${FIELDS}&limit=${limit}&access_token=${token}`;
    const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) throw new Error(`Instagram API responded ${res.status}`);

    const { data } = (await res.json()) as { data: ApiMedia[] };
    const posts = data
      .filter((m) => m.media_url)
      .map<InstagramPost>((m) => ({
        id: m.id,
        mediaType: m.media_type,
        mediaUrl: m.media_url!,
        thumbnailUrl: m.thumbnail_url,
        permalink: m.permalink,
        caption: m.caption,
      }));

    return posts.length ? posts : fallbackInstagramPosts.slice(0, limit);
  } catch (error) {
    console.error("[instagram] feed unavailable, using fallback posts:", error);
    return fallbackInstagramPosts.slice(0, limit);
  }
}
