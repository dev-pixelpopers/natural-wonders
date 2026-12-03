"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useConsent } from "@/components/consent/CookieConsent";

/*
 * Tracking tags, loaded only with the visitor's consent. Everything here is
 * managed in the CMS:
 *
 *  - Site settings → Analytics: GA4 and Google Tag Manager wait for "analytics";
 *    Google Ads, the Meta Pixel and the TikTok Pixel wait for "marketing".
 *  - SEO → Scripts & tags: any other snippet, on every page or one page, each
 *    marked "always", "analytics" or "marketing". (Every-page snippets that
 *    need no consent are rendered on the server by CustomCode instead, so
 *    verification tags and structured data are in the HTML.)
 *
 * Google tags are Consent Mode v2 ready: the root layout sets every signal to
 * "denied" by default and src/lib/consent.ts sends "update" on each choice.
 * Opt-outs take effect on the next page load.
 *
 * NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_META_PIXEL_ID / NEXT_PUBLIC_TIKTOK_PIXEL_ID in
 * the environment still work when the CMS has no ID saved.
 *
 * When adding a new vendor, list it and its cookies on the Cookie Policy page
 * (CMS → Pages → Cookie Policy), and bump CONSENT_VERSION in src/lib/consent.ts
 * so existing visitors are asked again.
 */

export type TrackingIds = {
  ga4: string | null;
  gtm: string | null;
  googleAds: string | null;
  metaPixel: string | null;
  tiktokPixel: string | null;
};

export type ClientScript = { id: number; target: string; location: "head" | "body"; consent: "none" | "analytics" | "marketing"; code: string };

const valid = (id: string | null | undefined, re: RegExp) => (id && re.test(id.trim()) ? id.trim() : null);

/** "/About/" → "/about": the same normalisation the CMS uses for a snippet's page. */
const normalise = (path: string) => path.toLowerCase().replace(/\/+$/, "") || "/";

/**
 * Adds a pasted snippet to the page: scripts are re-created so the browser
 * runs them (HTML inserted with innerHTML never runs its scripts).
 */
function inject(snippet: ClientScript): Node[] {
  const parent = snippet.location === "body" ? document.body : document.head;
  const template = document.createElement("template");
  template.innerHTML = snippet.code;
  const added: Node[] = [];
  template.content.childNodes.forEach((node) => {
    let el: Node = node;
    if (node instanceof HTMLScriptElement) {
      const script = document.createElement("script");
      for (const attr of Array.from(node.attributes)) script.setAttribute(attr.name, attr.value);
      script.text = node.text;
      el = script;
    } else {
      el = node.cloneNode(true);
    }
    if (el instanceof Element) el.setAttribute("data-cms-script", String(snippet.id));
    parent.appendChild(el);
    added.push(el);
  });
  return added;
}

/** Snippets run once per page view; every-page snippets once per visit. */
const injected = new Map<string, Node[]>();

function CmsSnippets({ scripts }: { scripts: ClientScript[] }) {
  const pathname = usePathname();
  const { hasConsent, consent } = useConsent();

  useEffect(() => {
    const path = normalise(pathname ?? "/");
    const allowed = (s: ClientScript) => s.consent === "none" || hasConsent(s.consent);
    const wanted = scripts.filter((s) => allowed(s) && (s.target === "*" ? s.consent !== "none" : normalise(s.target) === path));

    // One-page snippets from the page the visitor just left are taken out.
    for (const [key, nodes] of injected) {
      if (key.startsWith("page:") && !key.endsWith(`@${path}`)) {
        nodes.forEach((n) => n.parentNode?.removeChild(n));
        injected.delete(key);
      }
    }
    for (const s of wanted) {
      const key = s.target === "*" ? `site:${s.id}` : `page:${s.id}@${path}`;
      if (!injected.has(key)) injected.set(key, inject(s));
    }
  }, [pathname, scripts, consent, hasConsent]);

  return null;
}

export function ConsentScripts({ ids, scripts }: { ids: TrackingIds; scripts: ClientScript[] }) {
  const { hasConsent, consent } = useConsent();
  // Read so this component re-renders when the choice changes.
  void consent;

  const analytics = hasConsent("analytics");
  const marketing = hasConsent("marketing");

  const ga4 = valid(ids.ga4 ?? process.env.NEXT_PUBLIC_GA_ID, /^G-[A-Z0-9]+$/);
  const gtm = valid(ids.gtm, /^GTM-[A-Z0-9]+$/);
  const ads = valid(ids.googleAds, /^AW-\d+$/);
  const meta = valid(ids.metaPixel ?? process.env.NEXT_PUBLIC_META_PIXEL_ID, /^\d+$/);
  const tiktok = valid(ids.tiktokPixel ?? process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID, /^[A-Z0-9]+$/);

  // gtag.js serves GA4 and Google Ads; it loads for whichever of them is allowed.
  const gtagIds = [analytics ? ga4 : null, marketing ? ads : null].filter((v): v is string => !!v);

  return (
    <>
      {gtagIds.length > 0 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gtagIds[0]}`} strategy="afterInteractive" />
          <Script id="gtag-init" strategy="afterInteractive">
            {`gtag('js', new Date());${gtagIds.map((id) => `gtag('config', '${id}');`).join("")}`}
          </Script>
        </>
      )}

      {analytics && gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}

      {marketing && meta && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${meta}');fbq('track','PageView');`}
        </Script>
      )}

      {marketing && tiktok && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=d.createElement("script");o.type="text/javascript",o.async=!0,o.src=r+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${tiktok}');ttq.page();}(window,document,'ttq');`}
        </Script>
      )}

      {scripts.length > 0 && <CmsSnippets scripts={scripts} />}
    </>
  );
}
