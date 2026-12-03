import type { Metadata } from "next";
import Link from "next/link";
import { CircleBadge, PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
// Hidden on this page; uncomment (with its usage below) to bring the catalog back.
// import { CategoriesCatalog } from "@/components/sections/CategoriesCatalog";
import { Contact } from "@/components/sections/Contact";
import { ExploreByCategory } from "@/components/sections/ExploreByCategory";
import { Testimonials } from "@/components/sections/Testimonials";
import { categories } from "@/data/content";
import { withSeo } from "@/lib/site";

export const metadata: Metadata = withSeo({
  // title: "Product Categories | Natural Wunderz", (the layout template adds the site name, so it showed twice)
  title: "Product Categories",
  description:
    "Hair care, body care, skin care, men's care, pet care and baby care: everyday personal care categories developed with fresh perspectives by Natural Wunderz.",
}, "/categories");


export default function CategoriesPage() {
  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        {/* Same Hero Banner as Products Page */}
        <PageHero
          crumbs={[{ label: "Categories" }]}
          title={
            <>
              Product Categories.
              <br />
              Everyday Essentials.
            </>
          }
          intro="We bring premium formulas to everyday categories, with products designed to feel as good as they perform."
          // aside={<CircleBadge href="#categories-catalog" label="Browse Catalog" />}
        >
          {/* <nav aria-label="Categories" className="mt-14">
            <ul className="flex flex-wrap justify-center gap-[14px]">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="block rounded-[10px] bg-sage-light p-[20px] text-[18px] leading-[0.9] tracking-[-0.02em] text-night uppercase transition-colors hover:bg-sage"
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav> */}
        </PageHero>

        {/* Categories Catalog with filters and products grid: hidden on this page for now.
        <div className="pt-10">
          <CategoriesCatalog />
        </div>
        */}

        {/* Explore By Category (moved out of CategoriesCatalog): the main content of this page */}
        <ExploreByCategory />

        {/* Real Customer Testimonials */}
        <Testimonials />

        {/* Contact Section */}
        <Contact
          title="Develop With Us Across Categories."
          intro="Looking for specific formulas, custom pack sizes, or Contract Manufacturing options in these categories? Tell us what you have in mind and our team will put together options."
          defaultInterest="products"
        />
      </main>
      <SiteFooter />
    </>
  );
}
