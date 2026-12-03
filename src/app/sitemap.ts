import type { MetadataRoute } from "next";
import { brands, categories } from "@/data/content";
import { absoluteUrl } from "@/lib/site";

type Entry = MetadataRoute.Sitemap[number];

/** Served at /sitemap.xml. Brand and category pages come from the same data as their generateStaticParams. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const page = (path: string, priority: number, changeFrequency: Entry["changeFrequency"] = "monthly"): Entry => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency,
    priority,
  });

  return [
    page("/", 1, "weekly"),
    page("/brands", 0.9, "weekly"),
    page("/contract-manufacturing", 0.9),
    page("/categories", 0.8),
    page("/products", 0.8),
    page("/capabilities", 0.8),
    page("/about", 0.7),
    page("/resources", 0.6, "weekly"),
    page("/contact", 0.6),
    ...brands.map((b) => page(`/brands/${b.slug}`, 0.8)),
    ...categories.map((c) => page(`/categories/${c.slug}`, 0.7)),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
    page("/cookies", 0.2, "yearly"),
    page("/returns", 0.2, "yearly"),
    page("/accessibility", 0.2, "yearly"),
  ];
}
