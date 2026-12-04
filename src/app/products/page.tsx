import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CircleBadge, PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
// Hidden per client feedback; uncomment to bring the section back.
// import { Portfolio } from "@/components/sections/Portfolio";
import { SharedTestimonials } from "@/components/sections/Shared";
import { Lines } from "@/components/ui/Lines";
import { PillLink } from "@/components/ui/PillLink";
import { assertPublished, fill, getBrands, getCategories, pageMetadata } from "@/lib/content";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("products");
}

/** Copy: CMS → Pages → Products; each category's row (incl. product types): Content → Categories. */
export default async function ProductsPage() {
  const [{ sections: s }, brands, categories] = await Promise.all([assertPublished("products"), getBrands(), getCategories()]);

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        <PageHero
          crumbs={[{ label: "Products" }]}
          title={<Lines text={s.hero!.title} />}
          intro={s.hero!.intro}
          aside={s.hero!.badge ? <CircleBadge href="#categories" label={s.hero!.badge} /> : undefined}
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
        {s.list && (
        <section id="categories" className="scroll-mt-10 px-gutter-x">
          <ul className="mx-auto flex max-w-[1500px] flex-col gap-[clamp(64px,8vw,140px)]">
            {categories.map((c, i) => {
              const flip = i % 2 === 1;
              const carriedBy = brands.filter((b) => b.detail?.categories.includes(c.title));
              return (
                <li key={c.slug} id={c.slug} className="scroll-mt-10">
                  <article className={`relative flex flex-col lg:flex-row lg:items-center ${flip ? "lg:flex-row-reverse" : ""}`}>
                    {/* Was: aspect-[377/586] at every width. Square at 1024 and below (max-[1025px]), portrait above */}
                    {/* QA 1366/1280: the tall portrait frame (≈640px) dwarfed the cream card and ran past laptop screens, so between
                        1026px and 1440px it is a shorter 4:5 portrait; the full 377:586 frame returns above 1440px. */}
                    <div className="relative z-10 mx-auto aspect-[377/586] w-[min(100%,420px)] shrink-0 overflow-hidden rounded-[49px] border-[15px] border-forest max-[1025px]:aspect-square min-[1026px]:max-[1440px]:aspect-[4/5] lg:mx-0 lg:w-[34%]">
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
                        {s.list!.eyebrow} {String(i + 1).padStart(2, "0")}
                      </p>
                      <h2 className="-mt-4 font-valturin text-[clamp(2.75rem,4.2vw,5rem)] leading-[0.9] tracking-[-0.02em] uppercase">{c.title}</h2>
                      <p className="max-w-[560px] text-[clamp(16px,1.0417vw,20px)] leading-[1.45]">{c.description}</p>

                      <ul className="grid max-w-[560px] grid-cols-2 gap-x-[clamp(16px,1.25vw,24px)] gap-y-3 border-t border-forest/15 pt-[clamp(16px,1.25vw,24px)] text-[clamp(16px,0.8855vw,17px)]">
                        {c.productTypes.map((t) => (
                          <li key={t} className="flex items-center gap-3">
                            <span aria-hidden className="size-[6px] rounded-full bg-sage" />
                            {t}
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-x-[clamp(18px,1.6667vw,32px)] gap-y-4">
                        {carriedBy.length > 0 && (
                          <p className="text-[16px]">
                            {s.list!.found_in}{" "}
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
                        <PillLink href="#contact">{fill(s.list!.button, { category: c.title })}</PillLink>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
        )}

        {/* Hidden per client feedback; uncomment to bring the section back.
        <div className="pt-[clamp(72px,8vw,140px)]">
          <Portfolio />
        </div>
        */}
        {s.testimonials && <SharedTestimonials />}
        {s.contact && <Contact title={s.contact.title} intro={s.contact.intro} defaultInterest="products" />}
      </main>
      <SiteFooter overlap={!!s.contact} />
    </>
  );
}
