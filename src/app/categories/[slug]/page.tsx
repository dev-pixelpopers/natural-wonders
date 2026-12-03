import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleBadge, PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
import { SharedTestimonials } from "@/components/sections/Shared";
import { SingleCategoryCatalog } from "@/components/sections/SingleCategoryCatalog";
import type { CategorySlug } from "@/data/categoryProducts";
import { fill, getBrands, getCategories, getCategory, getPage, getProducts, seoMetadata } from "@/lib/content";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

// Categories added in the CMS after a build get their page on first visit.
export const dynamicParams = true;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return {};

  return seoMetadata(
    {
      title: category.seo?.title || category.title,
      description: category.seo?.description || category.description,
      ogImage: category.seo?.ogImage || category.image || null,
    },
    `/categories/${slug}`,
  );
}

/** Content: CMS → Content → Categories / Products; fixed headings: Pages → Categories → Category page template. */
export default async function SingleCategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const [category, categories, allProducts, page, brands] = await Promise.all([getCategory(slug), getCategories(), getProducts(), getPage("categories"), getBrands()]);
  if (!category || !page.published) notFound();

  const s = page.sections;
  const t = s.category_page!;
  const products = allProducts.filter((p) => p.categorySlug === slug);
  const names = { category: category.title, category_lower: category.title.toLowerCase() };

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        {/* Same Hero Banner matching Products and Categories pages, tailored for this category */}
        <PageHero
          crumbs={[{ label: "Categories", href: "/categories" }, { label: category.title }]}
          title={<>{category.title}.</>}
          intro={category.description}
          aside={t.badge ? <CircleBadge href="#products" label={t.badge} /> : undefined}
        />

        {/* Single Category Catalog without category tabs, focused on products & formats */}
        <div className="pt-[clamp(22px,2.0834vw,40px)]">
          <SingleCategoryCatalog
            categorySlug={category.slug as CategorySlug}
            categoryTitle={category.title}
            categoryDescription={category.description}
            products={products}
            spotlight={category.spotlight}
            categories={categories.map(({ slug, title, description }) => ({ slug, title, description }))}
            brands={brands.map(({ slug, name }) => ({ slug, name }))}
          />
        </div>

        {/* Real Customer Testimonials */}
        {s.testimonials && <SharedTestimonials />}

        {/* Contact Section */}
        <Contact title={fill(t.contact_title, names)} intro={fill(t.contact_intro, names)} defaultInterest="products" />
      </main>
      <SiteFooter />
    </>
  );
}
