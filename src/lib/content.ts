/**
 * The site's content: from the CMS when it's connected (see lib/cms.ts), from
 * the built-in data (src/data/*, src/content/defaults.ts) otherwise.
 *
 * Every getter returns data in exactly the shapes the components already
 * use. A page section switched off in the CMS comes back as `null`, and the
 * page leaves it out.
 */
import "server-only";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { pageDefaults, productTypes, brandPhotoPositions, siteDefaults, type PageSlug } from "@/content/defaults";
import { categoryProducts, categorySpotlights, type CategoryProduct, type CategorySpotlight } from "@/data/categoryProducts";
import { brands as staticBrands, categories as staticCategories, testimonials as staticTestimonials, type Brand as StaticBrand, type Category as StaticCategory, type Testimonial } from "@/data/content";
import { fallbackInstagramPosts, INSTAGRAM_POST_COUNT, type InstagramPost } from "@/data/instagram";
import { brandDetails, type BrandDetail } from "@/data/pages";
import { collection, fromCms } from "@/lib/cms";
import { SITE_INDEXABLE, SITE_LOCALE, SITE_URL } from "@/lib/site";

/* ───────────────────────────── Types ───────────────────────────── */

export type Seo = { title: string | null; description: string | null; ogImage: string | null; robots?: string | null; keywords?: string | null };

export type Brand = StaticBrand & { photoPosition?: string | null; detail: BrandDetail | null; seo?: Seo };
export type Category = StaticCategory & { productTypes: string[]; spotlight: CategorySpotlight | null; seo?: Seo };
export type { CategoryProduct, Testimonial };

type Sections<S extends PageSlug> = (typeof pageDefaults)[S]["sections"];
/** A page's sections: each one's content (built-in values filled in), or null when switched off. */
export type PageSections<S extends PageSlug> = {
  [K in keyof Sections<S>]: (Sections<S>[K] extends { content: infer C } ? C : never) | null;
};

/* ───────────────────────────── Site ───────────────────────────── */

const SITE_FALLBACK = {
  ...siteDefaults,
  // NEXT_PUBLIC_SITE_URL (src/lib/site.ts) until the CMS has a website URL.
  site_url: SITE_URL,
  site_keywords: null as string | null,
  default_og_image: null as string | null,
  favicon: null as string | null,
  apple_touch_icon: null as string | null,
  company_phone: null as string | null,
  company_address: null as string | null,
  social_tiktok: null as string | null,
  social_linkedin: null as string | null,
  social_youtube: null as string | null,
  social_x: null as string | null,
  social_pinterest: null as string | null,
  google_analytics_id: null as string | null,
  google_tag_manager_id: null as string | null,
  google_ads_id: null as string | null,
  meta_pixel_id: null as string | null,
  tiktok_pixel_id: null as string | null,
  google_site_verification: null as string | null,
  bing_site_verification: null as string | null,
  pinterest_site_verification: null as string | null,
  yandex_site_verification: null as string | null,
  // Site settings → Search engines
  search_indexing: null as boolean | null,
  twitter_handle: null as string | null,
  nav_main: null as NavItem[] | null,
  nav_footer_1: null as NavItem[] | null,
  nav_footer_2: null as NavItem[] | null,
  nav_legal: null as NavItem[] | null,
};

export const getSite = cache(async () => {
  const res = await fromCms<Partial<typeof SITE_FALLBACK>>("/site");
  const site = { ...SITE_FALLBACK } as typeof SITE_FALLBACK;
  if (res.ok) {
    for (const [key, value] of Object.entries(res.data)) {
      // Empty settings keep the built-in value; social links can be cleared to hide them.
      if (value !== null && value !== undefined && (value !== "" || key.startsWith("social_"))) {
        (site as Record<string, unknown>)[key] = value;
      }
    }
  }
  site.site_url = String(site.site_url || SITE_URL).replace(/\/+$/, "");
  return site;
});

export type SiteSettings = Awaited<ReturnType<typeof getSite>>;

/**
 * May search engines index the site? CMS → Site settings → Search engines decides. Without the CMS
 * (or before that switch is ever saved) NEXT_PUBLIC_SITE_INDEXABLE=true does; set it to "false" on a
 * staging deployment to keep that one out of search whatever the CMS says.
 */
export function isIndexable(site: SiteSettings): boolean {
  if (process.env.NEXT_PUBLIC_SITE_INDEXABLE === "false") return false;
  return typeof site.search_indexing === "boolean" ? site.search_indexing : SITE_INDEXABLE;
}

/** A page's robots metadata, with the same googleBot preview limits as the root layout when it can be indexed. */
function pageRobots(index: boolean, follow: boolean): Metadata["robots"] {
  return {
    index,
    follow,
    googleBot: index
      ? { index, follow, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 }
      : { index, follow },
  };
}

/** The X (Twitter) account credited on shared links, "@handle" (CMS → Search engines → Sharing), or undefined. */
export function twitterHandle(site: SiteSettings): string | undefined {
  const h = site.twitter_handle?.trim().replace(/^https?:\/\/(www\.)?(twitter|x)\.com\//i, "").replace(/\/.*$/, "");
  return h ? (h.startsWith("@") ? h : `@${h}`) : undefined;
}

const SOCIAL_ICONS: Record<string, string> = {
  instagram: "/assets/images/icon-instagram.png",
  facebook: "/assets/images/icon-facebook.png",
  tiktok: "/assets/images/icon-tiktok.png",
};

export type SocialLink = { key: string; label: string; href: string; icon: string | null };

/** The social profiles that have a real address in Site settings, in display order. */
export function socialLinks(site: SiteSettings): SocialLink[] {
  const all = [
    { key: "instagram", label: "Instagram", href: site.social_instagram },
    { key: "facebook", label: "Facebook", href: site.social_facebook },
    { key: "tiktok", label: "TikTok", href: site.social_tiktok },
    { key: "linkedin", label: "LinkedIn", href: site.social_linkedin },
    { key: "youtube", label: "YouTube", href: site.social_youtube },
    { key: "pinterest", label: "Pinterest", href: site.social_pinterest },
    { key: "x", label: "X", href: site.social_x },
  ];
  return all
    .filter((s) => !!s.href && /^https?:\/\/[^/]+\/.+/.test(String(s.href).trim()))
    .map((s) => ({ key: s.key, label: s.label, href: String(s.href).trim(), icon: SOCIAL_ICONS[s.key] ?? null }));
}

/** "{year}" in the copyright line becomes the current year. */
export const copyrightLine = (site: SiteSettings) => site.copyright.replaceAll("{year}", String(new Date().getFullYear()));

/* ─────────────────────────── Navigation ─────────────────────────── */

/** A menu item as saved in Settings → Navigation: a page (by address) or a custom link. */
export type NavItem = { page: string | null; url: string | null; label: string | null; new_tab?: boolean };
/** A link ready to render. */
export type NavLink = { label: string; href: string; newTab?: boolean };

const DEFAULT_NAV: Record<"nav_main" | "nav_footer_1" | "nav_footer_2" | "nav_legal", NavItem[]> = {
  nav_main: [
    ["home", "Home"],
    ["about", "About Us"],
    ["brands", "Our Brands"],
    ["categories", "Categories"],
    ["products", "Products"],
    ["capabilities", "Capabilities"],
    ["contract-manufacturing", "Contract Manufacturing"],
    ["resources", "Resources"],
    ["contact", "Contact"],
  ].map(([page, label]) => ({ page, label, url: null })),
  nav_footer_1: [
    ["about", "About Us"],
    ["brands", "Our Brands"],
    ["categories", "Categories"],
    ["products", "Products"],
  ].map(([page, label]) => ({ page, label, url: null })),
  nav_footer_2: [
    ["contract-manufacturing", "Contract Manufacturing"],
    ["resources", "Resources"],
    ["capabilities", "Capabilities"],
    ["contact", "Contact"],
  ].map(([page, label]) => ({ page, label, url: null })),
  nav_legal: [
    ["terms", "Terms"],
    ["privacy", "Privacy"],
    ["returns", "Returns"],
    ["cookies", "Cookies"],
    ["accessibility", "Accessibility"],
  ].map(([page, label]) => ({ page, label, url: null })),
};

/** Published pages from the CMS (slug → title), or null without the CMS. */
const getPublishedPages = cache(async (): Promise<Map<string, { title: string; robots?: string; updatedAt?: string }> | null> => {
  const res = await fromCms<{ slug: string; title: string; robots?: string; updatedAt?: string }[]>("/pages");
  return res.ok ? new Map(res.data.map((p) => [p.slug, p])) : null;
});

/** Whether a page is switched on in the CMS (always true without the CMS). */
export async function isPagePublished(slug: string): Promise<boolean> {
  const pages = await getPublishedPages();
  return !pages || pages.has(slug);
}

/** The header menu, footer columns and legal links (Settings → Navigation), resolved to links. */
export const getNavigation = cache(async () => {
  const [site, pages] = await Promise.all([getSite(), getPublishedPages()]);
  const pageHref = (slug: string) => (slug === "home" ? "/" : `/${slug}`);
  const resolve = (items: NavItem[]): NavLink[] =>
    items
      .map((item): NavLink | null => {
        if (item.page) {
          // Links to pages switched off in the CMS are left out.
          if (pages && !pages.has(item.page)) return null;
          const label = item.label || pages?.get(item.page)?.title || item.page;
          return { label, href: pageHref(item.page), newTab: !!item.new_tab };
        }
        if (!item.url || !item.label) return null;
        return { label: item.label, href: item.url, newTab: !!item.new_tab };
      })
      .filter((l): l is NavLink => l !== null);

  return {
    main: resolve(site.nav_main ?? DEFAULT_NAV.nav_main),
    footer: [resolve(site.nav_footer_1 ?? DEFAULT_NAV.nav_footer_1), resolve(site.nav_footer_2 ?? DEFAULT_NAV.nav_footer_2)],
    legal: resolve(site.nav_legal ?? DEFAULT_NAV.nav_legal),
  };
});

/* ───────────────────────────── Pages ───────────────────────────── */

type CmsPage = { slug: string; title: string; seo: Seo; sections: Record<string, unknown>; hidden?: string[] };

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/**
 * A section's content from the CMS on top of the built-in one: a field left
 * empty in the CMS keeps the built-in text, so a section never renders blank.
 */
function mergeSection(fallback: unknown, fromCms: unknown): unknown {
  if (!isObject(fallback)) return fromCms ?? fallback;
  if (!isObject(fromCms)) return fallback;
  const out: Record<string, unknown> = { ...fallback };
  for (const [key, value] of Object.entries(fromCms)) {
    if (value === null || value === undefined || value === "") continue;
    out[key] = value;
  }
  return out;
}

export type PageData<S extends PageSlug> = {
  title: string;
  seo: { title: string; description: string; ogImage: string | null; robots: string | null; keywords: string | null };
  sections: PageSections<S>;
  /** False when the page is switched off in the CMS. */
  published: boolean;
};

async function loadPage<S extends PageSlug>(slug: S): Promise<PageData<S>> {
  const def = pageDefaults[slug];
  const fallback = Object.fromEntries(Object.entries(def.sections).map(([key, s]) => [key, s.content])) as PageSections<S>;
  const base: PageData<S> = {
    title: def.title,
    seo: { ...def.seo, ogImage: null, robots: null, keywords: null },
    sections: fallback,
    published: true,
  };

  const res = await fromCms<CmsPage>(`/pages/${slug}`);
  if (!res.ok) return res.reason === "missing" ? { ...base, published: false } : base;

  const hidden = new Set(res.data.hidden ?? []);
  const sections = Object.fromEntries(
    Object.keys(def.sections).map((key) => {
      if (hidden.has(key)) return [key, null];
      return [key, key in res.data.sections ? mergeSection(fallback[key as keyof typeof fallback], res.data.sections[key]) : fallback[key as keyof typeof fallback]];
    }),
  ) as PageSections<S>;

  return {
    title: res.data.title || def.title,
    seo: {
      title: res.data.seo.title || def.seo.title,
      description: res.data.seo.description || def.seo.description,
      ogImage: res.data.seo.ogImage,
      robots: res.data.seo.robots ?? null,
      keywords: res.data.seo.keywords ?? null,
    },
    sections,
    published: true,
  };
}

/** A page's SEO and sections: CMS values over the built-in ones. */
export const getPage = cache(loadPage) as typeof loadPage;

/** Blocks used on several pages (contact panel and form, reviews heading, retailers, FAQ…). */
export const getShared = cache(async () => (await getPage("shared")).sections);

/** Ends the request with a 404 when the page is switched off in the CMS. */
export async function assertPublished<S extends PageSlug>(slug: S) {
  const page = await getPage(slug);
  if (!page.published) notFound();
  return page;
}

/** Search & sharing tags from SEO fields; titles get “ | {site name}” from the root layout's template. */
export async function seoMetadata(
  seo: { title?: string | null; description?: string | null; ogImage?: string | null; robots?: string | null; keywords?: string | null },
  path: string,
  options: { absoluteTitle?: boolean } = {},
): Promise<Metadata> {
  const site = await getSite();
  const title = seo.title || site.site_title;
  const description = seo.description || site.site_description;
  // No share image of its own: the CMS default, else the generated app/opengraph-image.
  const images = [seo.ogImage || site.default_og_image || { url: "/opengraph-image", width: 1200, height: 630, alt: site.site_name }];
  const robots = seo.robots?.toLowerCase();
  const keywords = (seo.keywords || site.site_keywords)?.split(",").map((k) => k.trim()).filter(Boolean);
  return {
    title: options.absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.site_name,
      locale: SITE_LOCALE,
      url: path,
      title: options.absoluteTitle ? title : `${title} | ${site.site_name}`,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      ...(twitterHandle(site) ? { site: twitterHandle(site) } : {}),
      title: options.absoluteTitle ? title : `${title} | ${site.site_name}`,
      description,
      images,
    },
    // While indexing is off (CMS → Site settings → Search engines) every page keeps the root layout's
    // noindex; once on, a page set to "noindex" in the CMS still keeps out of search.
    // Was: ...(isIndexable(site) && robots ? { robots: { index: !robots.includes("noindex"), follow: !robots.includes("nofollow") } } : {}),
    // That replaced the root layout's robots object, dropping its googleBot extras. Now an indexable page keeps them
    // (large image previews, full snippets); a page set to "noindex" sends noindex to Googlebot too.
    ...(isIndexable(site) && robots ? { robots: pageRobots(!robots.includes("noindex"), !robots.includes("nofollow")) } : {}),
  };
}

/** Metadata for one of the site's pages (its CMS SEO fields, falling back to the built-in text). */
export async function pageMetadata(slug: PageSlug): Promise<Metadata> {
  const page = await getPage(slug);
  if (!page.published) return { title: "Page Not Found", robots: { index: false } };
  return seoMetadata(page.seo, slug === "home" ? "/" : `/${slug}`, { absoluteTitle: slug === "home" });
}

/** "{brand}" / "{category}" / "{category_lower}" in a template, filled in. */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => values[key] ?? m);
}

/* ─────────────────────────── Collections ─────────────────────────── */

const staticBrandList: Brand[] = staticBrands.map((b) => ({
  ...b,
  photoPosition: brandPhotoPositions[b.slug] ?? null,
  detail: brandDetails[b.slug] ?? null,
}));

export const getBrands = cache(() => collection<Brand[]>("/brands", staticBrandList));

export const getBrand = cache(async (slug: string): Promise<Brand | null> => {
  const res = await fromCms<Brand>(`/brands/${encodeURIComponent(slug)}`);
  if (res.ok) return res.data;
  if (res.reason === "missing") return null;
  return staticBrandList.find((b) => b.slug === slug) ?? null;
});

const staticCategoryList: Category[] = staticCategories.map((c) => ({
  ...c,
  productTypes: productTypes[c.slug] ?? [],
  spotlight: categorySpotlights.find((s) => s.slug === c.slug) ?? null,
}));

export const getCategories = cache(() => collection<Category[]>("/categories", staticCategoryList));

export const getCategory = cache(async (slug: string): Promise<Category | null> => {
  const res = await fromCms<Category>(`/categories/${encodeURIComponent(slug)}`);
  if (res.ok) return res.data;
  if (res.reason === "missing") return null;
  return staticCategoryList.find((c) => c.slug === slug) ?? null;
});

export const getProducts = cache(() => collection<CategoryProduct[]>("/products", categoryProducts));

export const getTestimonials = cache(() => collection<Testimonial[]>("/testimonials", staticTestimonials));

/** A code snippet from the CMS (SEO → Scripts & tags). */
export type CustomScript = { id: number; target: string; location: "head" | "body"; consent: "none" | "analytics" | "marketing"; code: string };

/** Active snippets, in the CMS's order. None without the CMS. */
export const getScripts = cache(() => collection<CustomScript[]>("/scripts", []));

/**
 * The home page's Instagram posts: with INSTAGRAM_ACCESS_TOKEN set on the
 * website it calls Instagram directly (as before); otherwise the CMS fetches
 * them with the token saved in Site settings → Instagram. Falls back to the
 * built-in photos.
 */
export async function getInstagramPosts(limit = INSTAGRAM_POST_COUNT): Promise<InstagramPost[]> {
  if (process.env.INSTAGRAM_ACCESS_TOKEN) {
    const { getInstagramPosts: direct } = await import("@/lib/instagram");
    return direct(limit);
  }
  const res = await fromCms<InstagramPost[]>(`/instagram?limit=${limit}`);
  return res.ok && res.data.length ? res.data.slice(0, limit) : fallbackInstagramPosts.slice(0, limit);
}
