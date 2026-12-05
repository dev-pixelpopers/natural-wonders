/*
 * Cookie consent: categories, storage and a tiny store the UI and future scripts can read.
 *
 * The visitor's choice lives in one first-party cookie (`nw_consent`), as JSON:
 *   { v: 1, ts: "2026-12-01T10:00:00.000Z", analytics: false, marketing: false }
 * `v` is CONSENT_VERSION. Bump it whenever the categories or the vendors behind them change
 * meaningfully (e.g. the first ad pixel goes live), so everyone is asked again.
 *
 * Usage from client code:
 *   import { hasConsent } from "@/lib/consent";
 *   if (hasConsent("analytics")) { ... }
 * or, in React, `useConsent()` from "@/components/consent/CookieConsent", which re-renders on change.
 * Tracking scripts themselves plug in at src/components/consent/ConsentScripts.tsx.
 */

export type ConsentCategory = "necessary" | "analytics" | "marketing";
export type OptionalCategory = Exclude<ConsentCategory, "necessary">;

export type ConsentState = {
  v: number;
  /** ISO timestamp of when the choice was made. */
  ts: string;
  analytics: boolean;
  marketing: boolean;
};

export const CONSENT_COOKIE = "nw_consent";
export const CONSENT_VERSION = 1;
/** Ask again after a year, as most regulators and ad platforms expect. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
/** Fired on window to reopen the preferences dialog (see openCookieSettings). */
export const OPEN_SETTINGS_EVENT = "nw:open-cookie-settings";

export const CATEGORIES: { id: ConsentCategory; label: string; description: string; required?: boolean }[] = [
  {
    id: "necessary",
    label: "Strictly necessary",
    description:
      "Needed for the site to work and to remember your cookie choice. These are always on and can’t be switched off.",
    required: true,
  },
  {
    id: "analytics",
    label: "Analytics",
    description:
      "Help us understand how visitors use the site (for example, which pages are popular) so we can improve it. Data is aggregated.",
  },
  {
    id: "marketing",
    label: "Marketing",
    description:
      "Used by advertising partners to show you relevant ads on other sites and measure how our campaigns perform. This may count as “sharing” personal information under some US state laws.",
  },
];

// ---------------------------------------------------------------------------
// Cookie read / write

function parse(raw: string | undefined): ConsentState | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>;
    if (data.v !== CONSENT_VERSION || typeof data.ts !== "string") return null;
    return { v: data.v, ts: data.ts, analytics: !!data.analytics, marketing: !!data.marketing };
  } catch {
    return null;
  }
}

function readCookie(): ConsentState | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  return parse(match?.slice(CONSENT_COOKIE.length + 1));
}

function writeCookie(state: ConsentState) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(state))}; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

// ---------------------------------------------------------------------------
// Store (for useSyncExternalStore)

let cached: ConsentState | null | undefined;
const listeners = new Set<() => void>();

export function getConsent(): ConsentState | null {
  if (cached === undefined) cached = readCookie();
  return cached;
}

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** True when the visitor has opted in to `category`. "necessary" is always true. */
export function hasConsent(category: ConsentCategory): boolean {
  if (category === "necessary") return true;
  return getConsent()?.[category] ?? false;
}

/** Browser's Global Privacy Control signal. US state laws (e.g. CCPA/CPRA) treat it as an opt-out of sale/sharing. */
/**
 * Runs in <head> before first paint (root layout). The cookie banner is now in the server HTML (so it paints with the
 * first frame instead of popping in after JavaScript, which made it the page's late LCP element); this marks
 * <html data-consent-decided> when a valid choice is already saved, and globals.css hides the banner under it, so
 * returning visitors never see it flash. Mirrors parse() above: same cookie name and version check.
 */
// Second part: marks <html data-fonts-ready> once the banner's two web fonts (Gotham, Valturin) have loaded (or after
// 3s; requested at DOMContentLoaded, when the @font-face rules are parsed). Until then globals.css keeps
// the banner invisible: painted in the fallback font, its text rewrapped when Gotham arrived and the bottom-anchored
// banner jumped (CLS 0.11 on /brands).
export const CONSENT_DECIDED_SCRIPT = `try{var m=document.cookie.match(/(?:^|; )${CONSENT_COOKIE}=([^;]*)/);if(m){var d=JSON.parse(decodeURIComponent(m[1]));if(d&&d.v===${CONSENT_VERSION}&&typeof d.ts==="string")document.documentElement.setAttribute("data-consent-decided","")}}catch(e){}try{var h=document.documentElement,r=function(){h.setAttribute("data-fonts-ready","")},f=document.fonts;if(f&&f.load){setTimeout(r,3000);var go=function(){Promise.all([f.load('16px "Gotham"'),f.load('16px "Valturin"')]).then(r,r)};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",go):go()}else r()}catch(e){document.documentElement.setAttribute("data-fonts-ready","")}`;

export function hasGlobalPrivacyControl(): boolean {
  return typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function saveConsent(choice: Record<OptionalCategory, boolean>) {
  const state: ConsentState = { v: CONSENT_VERSION, ts: new Date().toISOString(), ...choice };
  writeCookie(state);
  cached = state;
  updateGoogleConsent(state);
  listeners.forEach((l) => l());
}

/** Reopens the preferences dialog from anywhere (e.g. the footer's "Cookie settings"). */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

// ---------------------------------------------------------------------------
// Google Consent Mode v2
//
// The root layout sets every Google signal to "denied" before anything else runs
// (CONSENT_MODE_DEFAULT_SCRIPT). When a visitor chooses, we send an "update". This is
// harmless while no Google tag is installed, and means GA4 / Google Ads can be added
// later without touching the consent logic.

type Gtag = (...args: unknown[]) => void;

export function googleConsentSignals(state: Pick<ConsentState, "analytics" | "marketing"> | null) {
  const g = (on: boolean | undefined) => (on ? "granted" : "denied");
  return {
    analytics_storage: g(state?.analytics),
    ad_storage: g(state?.marketing),
    ad_user_data: g(state?.marketing),
    ad_personalization: g(state?.marketing),
  };
}

function updateGoogleConsent(state: ConsentState) {
  const gtag = (window as Window & { gtag?: Gtag }).gtag;
  gtag?.("consent", "update", googleConsentSignals(state));
}

/**
 * Inline script for <head>: defines gtag/dataLayer, sets Consent Mode v2 defaults to denied,
 * then immediately applies a saved choice so returning visitors aren't briefly "denied".
 */
export const CONSENT_MODE_DEFAULT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('consent', 'default', {
  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  analytics_storage: 'denied', functionality_storage: 'granted', security_storage: 'granted',
  wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);
try {
  var m = document.cookie.match(/(?:^|; )${CONSENT_COOKIE}=([^;]*)/);
  var c = m && JSON.parse(decodeURIComponent(m[1]));
  if (c && c.v === ${CONSENT_VERSION}) {
    gtag('consent', 'update', {
      analytics_storage: c.analytics ? 'granted' : 'denied',
      ad_storage: c.marketing ? 'granted' : 'denied',
      ad_user_data: c.marketing ? 'granted' : 'denied',
      ad_personalization: c.marketing ? 'granted' : 'denied'
    });
  }
} catch (e) {}
`;
