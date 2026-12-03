import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
// Previous scroll-stacked version, kept for reference; uncomment to switch back.
// import { Brands } from "@/components/sections/brands/Brands";
import { BrandsNew } from "@/components/sections/brands/BrandsNew";
import { Categories } from "@/components/sections/Categories-New";
import { Contact } from "@/components/sections/Contact";
import Hero from "@/components/sections/Hero";
// Hidden per client feedback; uncomment to bring the section back.
// import { Portfolio } from "@/components/sections/Portfolio";
import { SharedCapabilities, SharedReach, SharedTestimonials, SharedWhyBrands } from "@/components/sections/Shared";
// First draft copied from another project, kept for reference; uncomment to switch back.
// import InstagramSection from "@/components/sections/Instagram-Section";
import { Instagram } from "@/components/sections/Instagram";
import { getBrands, getCategories, getPage, pageMetadata } from "@/lib/content";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("home");
}

/** Copy: CMS → Pages → Home (and Shared sections); brands and categories under Content. */
export default async function Home() {
  const [{ sections: s }, brands, categories] = await Promise.all([getPage("home"), getBrands(), getCategories()]);

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        {s.hero && <Hero title={s.hero.title} intro={s.hero.intro} />}
        {/* <Brands /> */}
        {s.brands && <BrandsNew brands={brands} heading={s.brands.heading} intro={s.brands.intro} button={s.brands.card_button} />}
        {s.categories && <Categories categories={categories} heading={s.categories.heading} intro={s.categories.intro} />}
        {/* <Portfolio /> */}
        {s.why_brands && <SharedWhyBrands />}
        {s.reach && <SharedReach />}
        {s.capabilities && <SharedCapabilities />}
        {s.testimonials && <SharedTestimonials />}
        {/* <InstagramSection /> */}
        {s.instagram && <Instagram />}
        {s.contact && <Contact />}
      </main>
      <SiteFooter overlap={!!s.contact} />
    </>
  );
}
