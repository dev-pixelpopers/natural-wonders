/**
 * Talks to the Laravel CMS (backend/). Server-only.
 *
 * Set CMS_API_URL (e.g. http://127.0.0.1:8000 locally, the hosted CMS in
 * production) and pages read their content from the CMS API. Without it —
 * or whenever the CMS can't be reached — callers fall back to the built-in
 * content, so the site never breaks because the CMS is down.
 *
 * Caching: in production responses are cached for REVALIDATE_SECONDS and
 * tagged "cms", so saving in the CMS refreshes the site through
 * /api/revalidate. In `next dev` nothing is cached: a CMS save shows on the
 * next refresh.
 */
import "server-only";

export const CMS_TAG = "cms";
const REVALIDATE_SECONDS = 300;

/**
 * A build fetches many pages at once and must not quietly fall back to the
 * built-in content just because the CMS was slow (`php artisan serve`
 * answers one request at a time), so builds wait longer and retry once.
 */
const IS_BUILD = process.env.NEXT_PHASE === "phase-production-build";
const TIMEOUT_MS = IS_BUILD ? 30000 : 5000;
const ATTEMPTS = IS_BUILD ? 2 : 1;

export const CMS_API = process.env.CMS_API_URL?.trim().replace(/\/+$/, "") || null;

/**
 * Upload URLs are built from the CMS's own APP_URL, which may say http://
 * while the CMS is served over https://. Browsers block http media on an
 * https site, so links to the CMS are upgraded to match CMS_API_URL.
 */
const CMS_HOST = CMS_API?.startsWith("https://") ? CMS_API.slice("https://".length) : null;
const secureCmsLinks = (json: string) =>
  CMS_HOST ? json.replaceAll(`http://${CMS_HOST}/`, `https://${CMS_HOST}/`).replaceAll(`http:\\/\\/${CMS_HOST}\\/`, `https:\\/\\/${CMS_HOST}\\/`) : json;

/** "unavailable": no CMS configured / unreachable → use built-in content. "missing": the CMS answered 404. */
export type Fetched<T> = { ok: true; data: T } | { ok: false; reason: "unavailable" | "missing" };

let warned = false;
/**
 * Set once the CMS has refused a connection (nothing listening, e.g. the
 * local CMS isn't running during `npm run build`). Later requests then use
 * the built-in content straight away instead of each waiting to fail. On
 * the live site the pause lasts only 30 seconds.
 */
let refusedUntil = 0;
const NOT_LISTENING = new Set(["ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN", "EHOSTUNREACH"]);

export async function fromCms<T>(path: string, attempt = 1): Promise<Fetched<T>> {
  if (!CMS_API || Date.now() < refusedUntil) return { ok: false, reason: "unavailable" };
  try {
    const res = await fetch(`${CMS_API}/api/v1${path}`, {
      // no-cache: a proxy in front of the CMS (cPanel's nginx, a CDN) must ask the CMS, never answer from
      // its own copy; this site does the caching (tagged "cms", refreshed by /api/revalidate)
      headers: { Accept: "application/json", "Cache-Control": "no-cache", Pragma: "no-cache" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(process.env.NODE_ENV === "development"
        ? { cache: "no-store" as const }
        : { next: { revalidate: REVALIDATE_SECONDS, tags: [CMS_TAG] } }),
    });
    if (res.status === 404) return { ok: false, reason: "missing" };
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = JSON.parse(secureCmsLinks(await res.text())) as { data: T };
    return { ok: true, data: body.data };
  } catch (error) {
    const code = ((error as { cause?: { code?: string } }).cause?.code ?? "") as string;
    const refused = NOT_LISTENING.has(code);
    if (refused) refusedUntil = IS_BUILD ? Infinity : Date.now() + 30_000;
    else if (attempt < ATTEMPTS) return fromCms<T>(path, attempt + 1);
    if (!warned) {
      warned = true;
      console.warn(
        refused
          ? `[cms] Nothing is answering at ${CMS_API} (${code}) — is the CMS running? Using the built-in content.`
          : `[cms] ${CMS_API} unavailable (${(error as Error).message}) — using built-in content.`,
      );
    }
    return { ok: false, reason: "unavailable" };
  }
}

/** A collection from the CMS, or the fallback when the CMS can't be reached. */
export async function collection<T>(path: string, fallback: T): Promise<T> {
  const res = await fromCms<T>(path);
  return res.ok ? res.data : fallback;
}

/**
 * Forwards a form submission to the CMS (used by the /api/contact route, so
 * browsers never call the CMS directly). Returns the CMS's status and JSON
 * body, or null when the CMS isn't configured or reachable.
 */
export async function postToCms(path: string, payload: unknown, clientIp?: string | null) {
  if (!CMS_API) return null;
  try {
    const res = await fetch(`${CMS_API}/api/v1${path}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        // The CMS only trusts the visitor's address when it comes with the
        // shared secret — otherwise every visitor would share one spam limit.
        ...(clientIp ? { "X-Visitor-Ip": clientIp } : {}),
        ...(process.env.REVALIDATE_SECRET ? { "X-Site-Key": process.env.REVALIDATE_SECRET } : {}),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
    return { status: res.status, body: (await res.json().catch(() => ({}))) as Record<string, unknown> };
  } catch {
    return null;
  }
}
