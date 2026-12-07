import { fromCms } from "@/lib/cms";
import { getSite, isIndexable } from "@/lib/content";

/**
 * /robots.txt: written in the CMS (Site settings → Search engines), which shows the same text as a
 * preview. While indexing is off every crawler is kept out of the whole site.
 *
 * Without the CMS: indexing follows NEXT_PUBLIC_SITE_INDEXABLE (see isIndexable) and, when on, only
 * the form and cache endpoints under /api/ are kept out.
 *
 * Refreshed with the rest of the site after every CMS save (tag "cms"), at the latest every 5 minutes.
 */
export const revalidate = 300;

const OFF = "User-agent: *\nDisallow: /\n";

export async function GET() {
  const [site, cms] = await Promise.all([getSite(), fromCms<{ indexing: boolean; text: string }>("/robots")]);

  let text: string;
  if (!isIndexable(site)) {
    // Also covers a staging deployment forced off with NEXT_PUBLIC_SITE_INDEXABLE=false.
    text = OFF;
  } else if (cms.ok && cms.data.indexing && cms.data.text) {
    text = cms.data.text;
  } else {
    text = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site.site_url}/sitemap.xml\n`;
  }

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
