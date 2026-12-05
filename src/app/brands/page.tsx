import type { Metadata } from "next";
import { CircleBadge, PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BrandCard } from "@/components/sections/brands/BrandCard";
import { Contact } from "@/components/sections/Contact";
// Hidden per client feedback; uncomment to bring the section back.
// import { Portfolio } from "@/components/sections/Portfolio";
import { PillLink } from "@/components/ui/PillLink";
import { Lines } from "@/components/ui/Lines";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { assertPublished, fill, getBrands, pageMetadata } from "@/lib/content";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("brands");
}

/** Copy: CMS → Pages → Our Brands; the brands themselves: Content → Brands. */
export default async function BrandsPage() {
  const [{ sections: s }, brands] = await Promise.all([assertPublished("brands"), getBrands()]);
  // Show the front card of the homepage stack first
  const ordered = [...brands];

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        <PageHero
          crumbs={[{ label: "Our Brands" }]}
          title={<Lines text={s.hero!.title} />}
          intro={s.hero!.intro}
          // aside={<CircleBadge href="#brand-list" label="Meet the Brands" />}
        />

        {s.list && (
        <section id="brand-list" className="relative scroll-mt-10 px-gutter-x">
          <ul className="mx-auto flex max-w-[1650px] flex-col gap-[clamp(96px,10vw,180px)]">
            {ordered.map((brand, i) => {
              const detail = brand.detail;
              const flip = i % 2 === 1;
              return (
                <li
                  key={brand.slug}
                  className={`grid items-center gap-[clamp(48px,4.1667vw,80px)] ${flip ? "lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]"}`}
                >
                  <div className={`@container ${flip ? "lg:order-2" : ""}`}>
                    {/* Performance: the first card is in the first screen on phones (LCP), so its photos load eagerly */}
                    <BrandCard brand={brand} style={{ rotate: flip ? "-2deg" : "2deg" }} eager={i === 0} />
                  </div>
                  <div className={flip ? "lg:order-1" : ""}>
                    <p className="text-[14px] tracking-[0.12em] text-mint uppercase">
                      {String(i + 1).padStart(2, "0")} / {String(ordered.length).padStart(2, "0")}
                    </p>
                    <h2 className="mt-[clamp(16px,1.0417vw,20px)] font-valturin text-title text-white uppercase">{brand.name}</h2>
                    <p className="mt-[clamp(16px,1.25vw,24px)] font-valturin text-[clamp(1.375rem,1.8vw,2.125rem)] leading-[1.2] text-cream">
                      {detail?.tagline}
                    </p>
                    <p className="mt-[clamp(16px,1.25vw,24px)] text-body text-white/90">{detail?.intro || brand.description}</p>
                    <ul className="mt-[clamp(18px,1.6667vw,32px)] flex flex-wrap gap-3">
                      {(detail?.categories ?? []).map((c) => (
                        <li key={c} className="rounded-[10px] bg-sage-light px-4 py-3 text-[15px] leading-[0.9] tracking-[-0.02em] text-night uppercase">
                          {c}
                        </li>
                      ))}
                    </ul>
                    {detail && (
                      <PillLink href={`/brands/${brand.slug}`} tone="light" className="mt-[clamp(22px,2.0834vw,40px)]">
                        {fill(s.list!.button, { brand: brand.name })}
                      </PillLink>
                    )}
                  </div>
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

        {s.retailers && (
          <section className="px-4 pt-[clamp(96px,10vw,180px)]">
            <SectionHeading eyebrow={s.retailers.eyebrow} title={<Lines text={s.retailers.title} />} body={s.retailers.body} />
          </section>
        )}

        {s.contact && <Contact title={s.contact.title} intro={s.contact.intro} defaultInterest="brands" />}
      </main>
      <SiteFooter overlap={!!s.contact} />
    </>
  );
}
