import type { Metadata, Viewport } from "next";
import { ConsentScripts } from "@/components/consent/ConsentScripts";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { getClientScripts, SiteBodyCode, SiteHeadCode } from "@/components/layout/CustomCode";
import { SiteHeader } from "@/components/layout/SiteHeader";
import PreloaderGate from "@/components/preloader/PreloaderGate";
import { pageDefaults } from "@/content/defaults";
import { CONSENT_DECIDED_SCRIPT, CONSENT_MODE_DEFAULT_SCRIPT } from "@/lib/consent";
import { PRELOADER_SEEN_SCRIPT } from "@/lib/preloader";
import { getNavigation, getShared, getSite, isIndexable, socialLinks, twitterHandle } from "@/lib/content";
import { SITE_KEYWORDS, SITE_LOCALE, THEME_COLOR } from "@/lib/site";
import "./globals.css";

/** The MIME type for an icon URL, so browsers pick it without sniffing. */
function iconType(url: string): { type?: string } {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase();
  const types: Record<string, string> = { ico: "image/x-icon", png: "image/png", svg: "image/svg+xml", webp: "image/webp" };
  return ext && types[ext] ? { type: types[ext] } : {};
}

/** The generated default share image (app/opengraph-image.tsx), used until one is set in the CMS. */
const DEFAULT_SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630 };

/**
 * Site-wide defaults: CMS → Site settings → SEO defaults (each page sets its own title and description).
 * Indexing, robots.txt, verification tags and the X account: CMS → Site settings → Search engines.
 */
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const cmsKeywords = site.site_keywords?.split(",").map((k) => k.trim()).filter(Boolean);
  const images = site.default_og_image ? [site.default_og_image] : [{ ...DEFAULT_SHARE_IMAGE, alt: site.site_name }];
  return {
    metadataBase: new URL(site.site_url),
    title: { default: site.site_title, template: `%s | ${site.site_name}` },
    description: site.site_description,
    applicationName: site.site_name,
    keywords: cmsKeywords?.length ? cmsKeywords : SITE_KEYWORDS,
    authors: [{ name: site.site_name, url: site.site_url }],
    creator: site.site_name,
    publisher: site.site_name,
    category: "Beauty & Personal Care",
    formatDetection: { email: false, address: false, telephone: false },
    openGraph: { type: "website", siteName: site.site_name, locale: SITE_LOCALE, url: "/", title: site.site_title, description: site.site_description, images },
    twitter: { card: "summary_large_image", ...(twitterHandle(site) ? { site: twitterHandle(site) } : {}), title: site.site_title, description: site.site_description, images },
    // noindex until indexing is switched on (CMS → Site settings → Search engines; see isIndexable)
    robots: isIndexable(site)
      ? {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
        }
      : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
    // <meta> verification tags (CMS → Site settings → Search engines → Search engine verification).
    verification: {
      ...(site.google_site_verification ? { google: site.google_site_verification } : {}),
      ...(site.yandex_site_verification ? { yandex: site.yandex_site_verification } : {}),
      other: {
        ...(site.bing_site_verification ? { "msvalidate.01": site.bing_site_verification } : {}),
        ...(site.pinterest_site_verification ? { "p:domain_verify": site.pinterest_site_verification } : {}),
      },
    },
    ...(site.favicon
      ? { icons: { icon: [{ url: site.favicon, ...iconType(site.favicon) }], shortcut: site.favicon, apple: site.apple_touch_icon || site.favicon } }
      : {}),
  };
}

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  colorScheme: "light",
};

/** schema.org Organization + WebSite, from CMS → Site settings → Company and Social. */
function organizationJsonLd(site: Awaited<ReturnType<typeof getSite>>) {
  const url = site.site_url;
  const sameAs = socialLinks(site).map((s) => s.href);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${url}/#organization`,
        name: site.company_name || site.site_name,
        url,
        logo: `${url}/assets/images/logo.png`,
        description: site.site_description,
        ...(site.company_email ? { email: site.company_email } : {}),
        ...(site.company_phone ? { telephone: site.company_phone } : {}),
        ...(sameAs.length ? { sameAs } : {}),
        address: site.company_address
          ? { "@type": "PostalAddress", streetAddress: site.company_address, addressCountry: "US" }
          : { "@type": "PostalAddress", addressRegion: "CA", addressCountry: "US" },
        ...(site.company_email
          ? { contactPoint: [{ "@type": "ContactPoint", contactType: "customer service", email: site.company_email, areaServed: "US", availableLanguage: "English" }] }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        url,
        name: site.site_name,
        description: site.site_description,
        publisher: { "@id": `${url}/#organization` },
        inLanguage: "en-US",
      },
    ],
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [site, nav, shared, clientScripts] = await Promise.all([getSite(), getNavigation(), getShared(), getClientScripts()]);
  const headerMenu = shared.header_menu ?? pageDefaults.shared.sections.header_menu.content;

  return (
    // Was: <html lang="en" className="h-full antialiased"> — suppressHydrationWarning because PRELOADER_SEEN_SCRIPT
    // may add data-preloader-seen to <html> before React hydrates (that attribute only, children are still checked)
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Preloader already played this visit: hide it before first paint (src/lib/preloader.ts) */}
        <script id="preloader-seen" dangerouslySetInnerHTML={{ __html: PRELOADER_SEEN_SCRIPT }} />
        {/* Google Consent Mode v2 defaults (all denied) — must run before any Google tag. Sets no cookies. */}
        <script id="consent-mode-default" dangerouslySetInnerHTML={{ __html: CONSENT_MODE_DEFAULT_SCRIPT }} />
        {/* Cookie choice already saved: hide the server-rendered banner before first paint (src/lib/consent.ts) */}
        <script id="consent-decided" dangerouslySetInnerHTML={{ __html: CONSENT_DECIDED_SCRIPT }} />
        {/* Fonts used above the fold: start downloading before the CSS is parsed */}
        <link rel="preload" href="/assets/fonts/Valturin-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/Gotham-Book.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* schema.org Organization + WebSite */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(site)).replace(/</g, "\\u003c") }} />
        {/* CMS → SEO → Scripts & tags: every-page snippets that need no consent. */}
        <SiteHeadCode />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Skip link: first focusable element; the target sits just after the site header (SiteHeader). */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <PreloaderGate>
          {/* Site header lives here, outside every page's <main>, so it is the page's banner landmark.
              It used to be rendered inside Hero / PageHero (see the commented-out lines there). */}
          <SiteHeader nav={nav.main} email={site.company_email} socials={socialLinks(site)} menu={headerMenu} />
          {children}
          <CookieConsent />
          <ConsentScripts
            ids={{
              ga4: site.google_analytics_id,
              gtm: site.google_tag_manager_id,
              googleAds: site.google_ads_id,
              metaPixel: site.meta_pixel_id,
              tiktokPixel: site.tiktok_pixel_id,
            }}
            scripts={clientScripts}
          />
        </PreloaderGate>
        <SiteBodyCode />
      </body>
    </html>
  );
}
