import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CircleBadge, PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
// Hidden per client feedback; uncomment to bring the section back.
// import { Portfolio } from "@/components/sections/Portfolio";
import { Testimonials } from "@/components/sections/Testimonials";
import { PillLink } from "@/components/ui/PillLink";
import { brands, categories } from "@/data/content";
import { brandDetails } from "@/data/pages";
import { withSeo } from "@/lib/site";

export const metadata: Metadata = withSeo({
  title: "Products",
  description:
    "Hair care, body care, skin care, men's care, pet care and baby care: everyday categories developed with fresh perspectives by Natural Wunderz.",
}, "/products");

const productTypes: Record<string, string[]> = {
  "hair-care": ["Shampoos", "Conditioners", "Treatments", "Styling creams"],
  "body-care": ["Body washes", "Lotions & butters", "Body oils", "Fragrance mists"],
  "skin-care": ["Cleansers", "Moisturizers", "Serums", "Targeted treatments"],
  "mens-care": ["Beard oils", "Hair & body washes", "Conditioners", "Grooming essentials"],
  // PLACEHOLDER: confirm product types with the client.
  "pet-care": ["Shampoos", "Conditioners", "Coat sprays", "Paw care"],
  "baby-care": ["Gentle washes", "Lotions", "Shampoos", "Diaper care"],
};

export default function ProductsPage() {
  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        <PageHero
          crumbs={[{ label: "Products" }]}
          title={
            <>
              Everyday Categories.
              <br />
              Fresh Perspectives.
            </>
          }
          intro="We bring premium formulas to everyday categories, with products designed to feel as good as they perform."
          aside={<CircleBadge href="#categories" label="Browse Categories" />}
        >
          <nav aria-label="Categories" className="mt-[clamp(31px,2.9167vw,56px)]">
            <ul className="flex flex-wrap justify-center gap-[14px]">
              {categories.map((c) => (
                <li key={c.slug}>
                  <a
                    href={`#${c.slug}`}
                    className="block rounded-[10px] bg-sage-light p-[clamp(16px,1.0417vw,20px)] text-[clamp(16px,0.9375vw,18px)] leading-[0.9] tracking-[-0.02em] text-night uppercase transition-colors hover:bg-sage"
                  >
                    {c.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </PageHero>

        {/* One row per category: photo frame overlapping the cream card, as on the homepage */}
        <section id="categories" className="scroll-mt-10 px-gutter-x">
          <ul className="mx-auto flex max-w-[1500px] flex-col gap-[clamp(64px,8vw,140px)]">
            {categories.map((c, i) => {
              const flip = i % 2 === 1;
              const carriedBy = brands.filter((b) => brandDetails[b.slug]?.categories.includes(c.title));
              return (
                <li key={c.slug} id={c.slug} className="scroll-mt-10">
                  <article className={`relative flex flex-col lg:flex-row lg:items-center ${flip ? "lg:flex-row-reverse" : ""}`}>
                    {/* Was: aspect-[377/586] at every width. Square at 1024 and below (max-[1025px]), portrait above */}
                    <div className="relative z-10 mx-auto aspect-[377/586] w-[min(100%,420px)] shrink-0 overflow-hidden rounded-[49px] border-[15px] border-forest max-[1025px]:aspect-square lg:mx-0 lg:w-[34%]">
                      <div className="absolute inset-0 overflow-hidden rounded-[34px]">
                        {/* <Image src={c.image} alt="" width={2752} height={1536} sizes="1050px" className="absolute max-w-none" style={c.crop} /> */}
                        {/* New category photos aren't cropped, so cover the frame instead of stretching to it. */}
                        <Image src={c.image} alt="" width={2752} height={1536} sizes="1050px" className="absolute max-w-none object-cover" style={c.crop} />
                      </div>
                    </div>

                    <div
                      className={`-mt-24 flex flex-1 flex-col gap-[clamp(18px,1.6667vw,32px)] rounded-[33px] bg-sand px-[clamp(24px,2.5vw,48px)] pt-32 pb-10 text-forest shadow-[0_4px_250px_0_black] lg:mt-0 lg:min-h-[clamp(448px,33.3334vw,640px)] lg:justify-center lg:py-[clamp(35px,3.3334vw,64px)] ${
                        flip ? "lg:-mr-[120px] lg:pr-[180px] lg:pl-16" : "lg:-ml-[120px] lg:pr-16 lg:pl-[180px]"
                      }`}
                    >
                      <p className="text-[14px] tracking-[0.12em] text-sage-ink uppercase">
                        Category {String(i + 1).padStart(2, "0")}
                      </p>
                      <h2 className="-mt-4 font-valturin text-[clamp(2.75rem,4.2vw,5rem)] leading-[0.9] tracking-[-0.02em] uppercase">{c.title}</h2>
                      <p className="max-w-[560px] text-[clamp(16px,1.0417vw,20px)] leading-[1.45]">{c.description}</p>

                      <ul className="grid max-w-[560px] grid-cols-2 gap-x-[clamp(16px,1.25vw,24px)] gap-y-3 border-t border-forest/15 pt-[clamp(16px,1.25vw,24px)] text-[clamp(16px,0.8855vw,17px)]">
                        {productTypes[c.slug]?.map((t) => (
                          <li key={t} className="flex items-center gap-3">
                            <span aria-hidden className="size-[6px] rounded-full bg-sage" />
                            {t}
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-x-[clamp(18px,1.6667vw,32px)] gap-y-4">
                        {carriedBy.length > 0 && (
                          <p className="text-[16px]">
                            Find it in{" "}
                            {carriedBy.map((b, j) => (
                              <span key={b.slug}>
                                {j > 0 && (j === carriedBy.length - 1 ? " & " : ", ")}
                                <Link href={`/brands/${b.slug}`} className="underline hover:text-sage-ink">
                                  {b.name}
                                </Link>
                              </span>
                            ))}
                          </p>
                        )}
                        <PillLink href="#contact">Enquire About {c.title}</PillLink>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Hidden per client feedback; uncomment to bring the section back.
        <div className="pt-[clamp(72px,8vw,140px)]">
          <Portfolio />
        </div>
        */}
        <Testimonials />
        <Contact
          title="Find the Right Products."
          intro="Looking for a specific category, pack size or price point? Tell us what you have in mind and our team will put together options."
          defaultInterest="products"
        />
      </main>
      <SiteFooter />
    </>
  );
}
