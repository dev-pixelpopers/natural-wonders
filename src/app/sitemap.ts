import type { MetadataRoute } from "next";

import { fromCms } from "@/lib/cms";
import { getBrands, getCategories, getSite } from "@/lib/content";

/** Every page the site's own routes serve, in sitemap order (Shared sections is not a page). */
const PAGES: { path: string; slug: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", slug: "home", priority: 1, changeFrequency: "weekly" },
  { path: "/brands", slug: "brands", priority: 0.9, changeFrequency: "weekly" },
  { path: "/contract-manufacturing", slug: "contract-manufacturing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/categories", slug: "categories", priority: 0.8, changeFrequency: "monthly" },
  { path: "/products", slug: "products", priority: 0.8, changeFrequency: "monthly" },
  { path: "/capabilities", slug: "capabilities", priority: 0.8, changeFrequency: "monthly" },
  { path: "/about", slug: "about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/resources", slug: "resources", priority: 0.6, changeFrequency: "weekly" },
  { path: "/contact", slug: "contact", priority: 0.6, changeFrequency: "monthly" },
  { path: "/privacy", slug: "privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", slug: "terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cookies", slug: "cookies", priority: 0.2, changeFrequency: "yearly" },
  { path: "/returns", slug: "returns", priority: 0.2, changeFrequency: "yearly" },
  { path: "/accessibility", slug: "accessibility", priority: 0.2, changeFrequency: "yearly" },
];

/**
 * /sitemap.xml — every page, brand and category. With the CMS connected,
 * pages switched off or set to "noindex" there are left out, and each entry
 * carries its real last-change date.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, brands, categories, cms] = await Promise.all([
    getSite(),
    getBrands(),
    getCategories(),
    fromCms<{ path: string; updatedAt?: string }[]>("/sitemap"),
  ]);
  const base = site.site_url;
  const now = new Date();
  const changed = new Map(cms.ok ? cms.data.map((e) => [e.path, e.updatedAt]) : []);
  const lastModified = (path: string) => {
    const at = changed.get(path);
    return at ? new Date(at) : now;
  };
  // Without the CMS every page is listed; with it, only what the CMS lists.
  const listed = (path: string) => !cms.ok || changed.has(path);

  return [
    ...PAGES.filter((p) => listed(p.path)).map((p) => ({
      url: `${base}${p.path}`,
      lastModified: lastModified(p.path),
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...brands
      .filter((b) => b.detail && listed(`/brands/${b.slug}`))
      .map((b) => ({ url: `${base}/brands/${b.slug}`, lastModified: lastModified(`/brands/${b.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...categories
      .filter((c) => listed(`/categories/${c.slug}`))
      .map((c) => ({ url: `${base}/categories/${c.slug}`, lastModified: lastModified(`/categories/${c.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
