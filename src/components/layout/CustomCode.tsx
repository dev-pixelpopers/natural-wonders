import type { ReactNode } from "react";

import { getScripts, type CustomScript } from "@/lib/content";

/*
  Every-page code snippets from the CMS (SEO → Scripts & tags) that need no
  cookie consent: verification <meta> tags, structured data, fonts, widgets.
  They are rendered on the server, straight into the <head> / end of <body>
  of every page, like a pasted tag would be.

  Snippets for one page, or that wait for analytics / marketing consent, are
  added in the browser by ConsentScripts instead.

  Head snippets are split into their tags and each is rendered as the real
  element: <script> (inline or src), <noscript>, <meta>, <link> and <style>
  (anything else can't live in a <head> and is dropped). End-of-body
  snippets keep any HTML they carry, such as a widget's container <div>.
*/

type Tag = {
  name: "script" | "noscript" | "style" | "meta" | "link";
  attrs: Record<string, string | true>;
  body: string;
};

const TAG_RE = /<(script|noscript|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>|<(meta|link)\b([^>]*?)\/?>/gi;
const ATTR_RE = /([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

/** HTML attribute names → React prop names. */
const PROP: Record<string, string> = {
  class: "className",
  charset: "charSet",
  "http-equiv": "httpEquiv",
  crossorigin: "crossOrigin",
  referrerpolicy: "referrerPolicy",
  nomodule: "noModule",
  fetchpriority: "fetchPriority",
  imagesizes: "imageSizes",
  imagesrcset: "imageSrcSet",
  hreflang: "hrefLang",
};

function parseSnippet(code: string): Tag[] {
  const tags: Tag[] = [];
  for (const m of code.matchAll(TAG_RE)) {
    const name = (m[1] ?? m[4]).toLowerCase() as Tag["name"];
    const attrs: Tag["attrs"] = {};
    for (const a of (m[2] ?? m[5] ?? "").matchAll(ATTR_RE)) {
      const key = a[1].toLowerCase();
      // Event handlers and inline styles don't belong in a pasted tag.
      if (key.startsWith("on") || key === "style") continue;
      attrs[key] = a[2] ?? a[3] ?? a[4] ?? true;
    }
    tags.push({ name, attrs, body: m[3] ?? "" });
  }
  return tags;
}

function props(attrs: Tag["attrs"]): Record<string, string | boolean> {
  return Object.fromEntries(
    Object.entries(attrs).map(([k, v]) => [k.startsWith("data-") || k.startsWith("aria-") ? k : (PROP[k] ?? k), v]),
  );
}

function render(tag: Tag, key: string): ReactNode {
  const p = props(tag.attrs);
  switch (tag.name) {
    case "meta":
      return <meta key={key} {...p} />;
    case "link":
      return <link key={key} {...p} />;
    case "style":
      return <style key={key} {...p} dangerouslySetInnerHTML={{ __html: tag.body }} />;
    case "noscript":
      return <noscript key={key} dangerouslySetInnerHTML={{ __html: tag.body }} />;
    case "script":
      return tag.attrs.src ? <script key={key} {...p} /> : <script key={key} {...p} dangerouslySetInnerHTML={{ __html: tag.body }} />;
  }
}

const serverSide = (location: "head" | "body") => (s: CustomScript) => s.target === "*" && (s.consent ?? "none") === "none" && s.location === location;

/** Every-page, no-consent snippets for the <head> (root layout). */
export async function SiteHeadCode() {
  const scripts = (await getScripts()).filter(serverSide("head"));
  return scripts.flatMap((s) => parseSnippet(s.code).map((tag, i) => render(tag, `cs-${s.id}-${i}`)));
}

/**
 * Every-page, no-consent snippets for the end of <body> (root layout), exactly
 * as pasted. Widgets fill their own containers as soon as they run, so React
 * is told not to expect the markup it sent (suppressHydrationWarning).
 */
export async function SiteBodyCode() {
  const scripts = (await getScripts()).filter(serverSide("body"));
  return scripts.map((s) => (
    <div key={s.id} data-cms-code={s.id} style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: s.code }} />
  ));
}

/** The snippets ConsentScripts adds in the browser (one page, or waiting for consent). */
export async function getClientScripts() {
  return (await getScripts()).filter((s) => s.target !== "*" || (s.consent ?? "none") !== "none");
}
