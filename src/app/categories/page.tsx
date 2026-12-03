import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
import { ExploreByCategory } from "@/components/sections/ExploreByCategory";
import { SharedTestimonials } from "@/components/sections/Shared";
import { Lines } from "@/components/ui/Lines";
import { assertPublished, getCategories, getProducts, pageMetadata } from "@/lib/content";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("categories");
}

/** Copy: CMS → Pages → Categories; the categories themselves: Content → Categories. */
export default async function CategoriesPage() {
  const [{ sections: s }, categories, products] = await Promise.all([assertPublished("categories"), getCategories(), getProducts()]);

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        {/* Same Hero Banner as Products Page */}
        <PageHero crumbs={[{ label: "Categories" }]} title={<Lines text={s.hero!.title} />} intro={s.hero!.intro} />

        {/* Categories Catalog with filters and products grid: hidden on this page for now.
        <div className="pt-10">
          <CategoriesCatalog />
        </div>
        */}

        {/* Explore By Category (moved out of CategoriesCatalog): the main content of this page */}
        {s.explore && <ExploreByCategory categories={categories} products={products} copy={s.explore} />}

        {/* Real Customer Testimonials */}
        {s.testimonials && <SharedTestimonials />}

        {/* Contact Section */}
        {s.contact && <Contact title={s.contact.title} intro={s.contact.intro} defaultInterest="products" />}
      </main>
      <SiteFooter overlap={!!s.contact} />
    </>
  );
}
