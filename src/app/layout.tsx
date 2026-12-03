import type { Metadata, Viewport } from "next";
import { ConsentScripts } from "@/components/consent/ConsentScripts";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { SiteHeader } from "@/components/layout/SiteHeader";
import PreloaderGate from "@/components/preloader/PreloaderGate";
import { CONSENT_MODE_DEFAULT_SCRIPT } from "@/lib/consent";
import { SITE_DESCRIPTION, SITE_INDEXABLE, SITE_KEYWORDS, SITE_NAME, SITE_URL, THEME_COLOR, organizationJsonLd, withSeo } from "@/lib/site";
import "./globals.css";

// Was:
// export const metadata: Metadata = {
//   title: { default: "Natural Wunderz", template: "%s | Natural Wunderz" },
//   description:
//     "Natural Wunderz is a beauty and personal-care manufacturer and brand builder, bringing products from concept to shelf.",
// };
export const metadata: Metadata = {
  ...withSeo({ description: SITE_DESCRIPTION }, "/"),
  alternates: undefined, // each page sets its own canonical (withSeo)
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | Beauty & Personal Care Manufacturer`, template: `%s | ${SITE_NAME}` },
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "Beauty & Personal Care",
  formatDetection: { email: false, address: false, telephone: false },
  // noindex until launch (SITE_INDEXABLE in src/lib/site.ts)
  robots: SITE_INDEXABLE
    ? {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
      }
    : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
  // Placeholder: fill in once Search Console / Bing Webmaster Tools give you a token.
  // verification: { google: "GOOGLE_SITE_VERIFICATION_TOKEN", other: { "msvalidate.01": "BING_TOKEN" } },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* Google Consent Mode v2 defaults (all denied) — must run before any Google tag. Sets no cookies. */}
        <script id="consent-mode-default" dangerouslySetInnerHTML={{ __html: CONSENT_MODE_DEFAULT_SCRIPT }} />
        {/* Fonts used above the fold: start downloading before the CSS is parsed */}
        <link rel="preload" href="/assets/fonts/Valturin-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/fonts/Gotham-Book.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* schema.org Organization + WebSite */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Skip link: first focusable element; the target sits just after the site header (SiteHeader). */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <PreloaderGate>
          {/* Site header lives here, outside every page's <main>, so it is the page's banner landmark.
              It used to be rendered inside Hero / PageHero (see the commented-out lines there). */}
          <SiteHeader />
          {children}
          <CookieConsent />
          <ConsentScripts />
        </PreloaderGate>
      </body>
    </html>
  );
}
