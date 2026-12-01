"use client";

// import Script from "next/script";
import { useConsent } from "@/components/consent/CookieConsent";

/*
 * Where third-party tracking scripts plug in. NONE are active yet.
 *
 * Rules for adding one:
 *  1. Put its ID in an env var (NEXT_PUBLIC_GA_ID, NEXT_PUBLIC_META_PIXEL_ID, NEXT_PUBLIC_TIKTOK_PIXEL_ID)
 *     so nothing loads in environments where it isn't set.
 *  2. Render it only inside the matching consent check below, so it never loads, and never
 *     sets cookies, before the visitor opts in. Opt-outs take effect on the next page load.
 *  3. Bump CONSENT_VERSION in src/lib/consent.ts so existing visitors are asked again, and list
 *     the new vendor and its cookies on the Cookie Policy page (src/data/legal.ts → `cookies`).
 *  4. Analytics-only tools go behind "analytics"; anything used for ad targeting, retargeting
 *     or conversion tracking (Meta Pixel, TikTok Pixel, Google Ads) goes behind "marketing".
 *
 * Google tags (GA4 / Google Ads) are already Consent Mode v2 ready: the root layout sets
 * every signal to "denied" by default and src/lib/consent.ts sends "update" on each choice.
 * gtag.js may therefore load for everyone in "cookieless ping" mode (Google's "advanced"
 * consent mode); the stricter "basic" mode shown here only loads it after analytics opt-in.
 */
export function ConsentScripts() {
  const { hasConsent, consent } = useConsent();
  // Read so this component re-renders when the choice changes.
  void consent;

  const analytics = hasConsent("analytics");
  const marketing = hasConsent("marketing");
  void analytics;
  void marketing;

  return (
    <>
      {/* ---- Google Analytics 4 (analytics) --------------------------------------------
      {analytics && process.env.NEXT_PUBLIC_GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`gtag('js', new Date()); gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');`}
          </Script>
        </>
      )}
      */}

      {/* ---- Meta (Facebook / Instagram) Pixel (marketing) ------------------------------
      {marketing && process.env.NEXT_PUBLIC_META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){...Meta's standard snippet...}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${process.env.NEXT_PUBLIC_META_PIXEL_ID}'); fbq('track', 'PageView');`}
        </Script>
      )}
      */}

      {/* ---- TikTok Pixel (marketing) ---------------------------------------------------
      {marketing && process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`!function (w, d, t) {...TikTok's standard snippet...; ttq.load('${process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID}'); ttq.page(); }(window, document, 'ttq');`}
        </Script>
      )}
      */}
    </>
  );
}
