/**
 * Exports the website's built-in content (src/data/*, src/content/defaults.ts)
 * to database/seeders/data/content.json, which DatabaseSeeder imports — so the
 * CMS starts with exactly what the site shows today, nothing retyped.
 *
 * Run from the repository root (Node 22+):
 *   node --experimental-strip-types --no-warnings backend/scripts/export-frontend-content.mjs
 *
 * Re-run it after adding a page section or data to the website, then
 * `php artisan db:seed --force` (which only adds what's missing).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

register("./ts-alias-loader.mjs", import.meta.url);

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const load = (path) => import(pathToFileURL(resolve(root, path)).href);

const { pageDefaults, productTypes, brandPhotoPositions, siteDefaults } = await load("src/content/defaults.ts");
const { brands, categories, testimonials } = await load("src/data/content.ts");
const { brandDetails } = await load("src/data/pages.ts");
const { categoryProducts, categorySpotlights } = await load("src/data/categoryProducts.ts");
const { SITE_KEYWORDS } = await load("src/lib/site.ts");

// The pages in admin order; "Shared sections" last.
const slugs = [...Object.keys(pageDefaults).filter((s) => s !== "shared"), "shared"];
const pages = slugs.map((slug) => {
  const page = pageDefaults[slug];
  return {
    slug,
    title: page.title,
    seo_title: page.seo.title || null,
    seo_description: page.seo.description || null,
    sections: Object.entries(page.sections).map(([key, section]) => ({ key, label: section.label, content: section.content })),
  };
});

const data = {
  settings: { ...siteDefaults, site_keywords: SITE_KEYWORDS.join(", ") },
  pages,
  brands: brands.map((b) => {
    const d = brandDetails[b.slug];
    return {
      slug: b.slug,
      name: b.name,
      title_lines: b.titleLines,
      description: b.description,
      description_width: b.descriptionWidth,
      layers: b.layers,
      shadow: b.shadow,
      photo_position: brandPhotoPositions[b.slug] ?? null,
      has_page: !!d,
      tagline: d?.tagline ?? null,
      intro: d?.intro ?? null,
      story: d?.story ?? [],
      categories: d?.categories ?? [],
      highlights: d?.highlights ?? [],
      gallery: d?.gallery ?? [],
      hero_image: d?.hero ?? null,
    };
  }),
  categories: categories.map((c) => {
    const s = categorySpotlights.find((x) => x.slug === c.slug);
    return {
      slug: c.slug,
      title: c.title,
      description: c.description,
      description_width: c.descriptionWidth,
      image: c.image,
      crop: c.crop,
      product_types: productTypes[c.slug] ?? [],
      spotlight: s
        ? { title: s.title, subtitle: s.subtitle, description: s.description, brand: s.brand, brandSlug: s.brandSlug, presentationImage: s.presentationImage, keyBenefits: s.keyBenefits }
        : null,
    };
  }),
  products: categoryProducts.map((p) => ({
    code: p.id,
    name: p.name,
    summary: p.summary,
    brand: p.brand,
    brand_slug: p.brandSlug,
    category_slug: p.categorySlug,
    sub_category: p.subCategory,
    scent: p.scent,
    size: p.size,
    highlights: p.highlights,
    image: p.image,
    featured: !!p.featured,
  })),
  testimonials: testimonials.map((t) => ({
    quote: t.quote,
    body: t.body,
    rating: t.rating,
    author: t.author ?? null,
    badge: t.badge ?? null,
    source: t.source ?? null,
    date: t.date ?? null,
    product: t.product ?? null,
    image: t.image,
    image_alt: t.imageAlt,
    frame: t.frame,
    crop: t.crop,
    tilt: t.tilt,
    product_tilt: t.productTilt ?? null,
    quote_at: t.quoteAt,
  })),
};

const out = resolve(root, "backend/database/seeders/data/content.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
console.log(
  `Wrote ${out}: ${pages.length} pages, ${data.brands.length} brands, ${data.categories.length} categories, ${data.products.length} products, ${data.testimonials.length} reviews.`,
);
