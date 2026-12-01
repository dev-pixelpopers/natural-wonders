import type { Metadata } from "next";
import { ConsentScripts } from "@/components/consent/ConsentScripts";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { SiteHeader } from "@/components/layout/SiteHeader";
import PreloaderGate from "@/components/preloader/PreloaderGate";
import { CONSENT_MODE_DEFAULT_SCRIPT } from "@/lib/consent";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Natural Wunderz", template: "%s | Natural Wunderz" },
  description:
    "Natural Wunderz is a beauty and personal-care manufacturer and brand builder, bringing products from concept to shelf.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* Google Consent Mode v2 defaults (all denied) — must run before any Google tag. Sets no cookies. */}
        <script id="consent-mode-default" dangerouslySetInnerHTML={{ __html: CONSENT_MODE_DEFAULT_SCRIPT }} />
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
