import { getBrands, getCategories, getSite } from "@/lib/content";

/**
 * /llms.txt — a plain-text guide to the site for AI search engines and LLMs (llmstxt.org format):
 * who the company is, then links to the pages that matter most. Built from CMS → Site settings,
 * Brands and Categories, so it stays in step with the sitemap.
 */
export const revalidate = 3600;

const PAGES: { path: string; title: string; note: string }[] = [
  { path: "/contract-manufacturing", title: "Contract Manufacturing", note: "Private-label and contract manufacturing for beauty and personal-care brands" },
  { path: "/capabilities", title: "Capabilities", note: "Formulation, R&D, filling, packaging and production" },
  { path: "/brands", title: "Brands", note: "The brands Natural Wunderz builds and sells" },
  { path: "/categories", title: "Categories", note: "Hair, skin, body, men's, baby and pet care" },
  { path: "/products", title: "Products", note: "Product types we make" },
  { path: "/about", title: "About", note: "Company story and experience" },
  { path: "/resources", title: "Resources", note: "Guides and articles" },
  { path: "/contact", title: "Contact", note: "Start a manufacturing or partnership inquiry" },
];

const POLICIES: { path: string; title: string }[] = [
  { path: "/privacy", title: "Privacy Policy" },
  { path: "/terms", title: "Terms of Use" },
  { path: "/returns", title: "Returns" },
  { path: "/accessibility", title: "Accessibility" },
];

const oneLine = (s?: string | null) => (s ?? "").replace(/\s+/g, " ").trim();

export async function GET() {
  const [site, brands, categories] = await Promise.all([getSite(), getBrands(), getCategories()]);
  const base = site.site_url;
  const link = (title: string, path: string, note?: string) => `- [${title}](${base}${path})${note ? `: ${oneLine(note)}` : ""}`;

  const lines = [
    `# ${site.company_name || site.site_name}`,
    "",
    `> ${oneLine(site.site_description)}`,
    "",
    [
      site.company_location ? `Location: ${site.company_location}.` : "",
      site.company_email ? `Email: ${site.company_email}.` : "",
      site.company_phone ? `Phone: ${site.company_phone}.` : "",
    ]
      .filter(Boolean)
      .join(" "),
    "",
    "## Main pages",
    "",
    link("Home", "/"),
    ...PAGES.map((p) => link(p.title, p.path, p.note)),
    "",
    "## Brands",
    "",
    ...brands.map((b) => link(b.name, b.detail ? `/brands/${b.slug}` : "/brands", b.description)),
    "",
    "## Categories",
    "",
    ...categories.map((c) => link(c.title, `/categories/${c.slug}`, c.description)),
    "",
    "## Optional",
    "",
    ...POLICIES.map((p) => link(p.title, p.path)),
    link("Sitemap", "/sitemap.xml"),
    "",
  ];

  return new Response(lines.join("\n").replace(/\n{3,}/g, "\n\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
