import type { Metadata } from "next";
import { contact, socials } from "@/data/content";

/**
 * Site-wide SEO settings. Placeholder values: replace before launch.
 * SITE_URL can be set per environment with NEXT_PUBLIC_SITE_URL (no trailing slash).
 */
// Was: fallback "https://www.naturalwunderz.com" (pre-launch address); the live site is www.nw-brands.com
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.nw-brands.com").replace(/\/$/, "");
/**
 * Search-engine indexing fallback. The switch lives in the CMS (Site settings → Search engines, see
 * isIndexable in lib/content.ts); this env value is used only without the CMS or before that switch
 * is first saved. NEXT_PUBLIC_SITE_INDEXABLE=false keeps a deployment out of search regardless.
 */
export const SITE_INDEXABLE = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";
export const SITE_NAME = "Natural Wunderz";
// Was (118 chars): "Natural Wunderz is a beauty and personal-care manufacturer and brand builder, bringing products from concept to shelf."
export const SITE_DESCRIPTION =
  "Natural Wunderz is a Southern California beauty and personal-care manufacturer and brand builder, taking hair, skin and body care from concept to shelf.";
export const SITE_KEYWORDS = [
  "Natural Wunderz",
  "contract manufacturing",
  "private label beauty",
  "personal care manufacturer",
  "hair care",
  "body care",
  "skin care",
  "men's care",
  "pet care",
  "baby care",
  "Southern California cosmetics manufacturer",
];
export const SITE_LOCALE = "en_US";
/** Fallback for withSeo only; the real X account is set in the CMS (Site settings → Search engines → Sharing). */
export const TWITTER_HANDLE = "";
export const THEME_COLOR = "#404b43"; // forest

/** Real social profile URLs only (skips "#" placeholders and mailto links). */
export const SOCIAL_PROFILES = socials.map((s) => s.href).filter((h) => /^https?:\/\//.test(h));

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Adds the canonical URL, Open Graph and Twitter tags to a page's metadata.
 * Needed per page because Next.js replaces (not merges) the layout's openGraph object,
 * so without this every page would share the home page's og:title and og:url.
 */
export function withSeo(meta: Metadata, path: string): Metadata {
  const title = typeof meta.title === "string" ? meta.title : undefined;
  const description = meta.description ?? SITE_DESCRIPTION;
  const ogTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  // A page that sets openGraph no longer inherits app/opengraph-image, so point at it unless the page brings its own image
  const pageImages = (meta.openGraph as { images?: unknown } | undefined)?.images;
  const images = pageImages ?? [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME }];
  return {
    ...meta,
    alternates: { canonical: path, ...meta.alternates },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      url: path,
      title: ogTitle,
      description,
      ...meta.openGraph,
      images,
    } as Metadata["openGraph"],
    twitter: {
      card: "summary_large_image",
      ...(TWITTER_HANDLE ? { site: TWITTER_HANDLE } : {}),
      title: ogTitle,
      description,
      images,
      ...meta.twitter,
    } as Metadata["twitter"],
  };
}

/** schema.org Organization + WebSite, rendered once in the root layout. */
export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: absoluteUrl("/assets/images/logo.png"),
      description: SITE_DESCRIPTION,
      email: contact.email,
      sameAs: SOCIAL_PROFILES,
      address: { "@type": "PostalAddress", addressRegion: "CA", addressCountry: "US" }, // placeholder
      contactPoint: [{ "@type": "ContactPoint", contactType: "customer service", email: contact.email, areaServed: "US", availableLanguage: "English" }],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-US",
    },
  ],
};
