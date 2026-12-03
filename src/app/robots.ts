import type { MetadataRoute } from "next";

import { getSite } from "@/lib/content";
import { SITE_INDEXABLE } from "@/lib/site";

/**
 * /robots.txt — blocks all crawlers until launch (NEXT_PUBLIC_SITE_INDEXABLE in src/lib/site.ts).
 * Once live, search engines and AI search crawlers can crawl the whole site; only the form and
 * cache endpoints under /api/ are kept out. The address comes from CMS → Site settings.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!SITE_INDEXABLE) return { rules: [{ userAgent: "*", disallow: "/" }] };
  const site = await getSite();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${site.site_url}/sitemap.xml`,
    host: site.site_url,
  };
}
