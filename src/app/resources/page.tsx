import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
import { Faq } from "@/components/sections/Faq";
import { Lines } from "@/components/ui/Lines";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { assertPublished, getShared, getSite, pageMetadata } from "@/lib/content";
import { img } from "@/lib/design";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("resources");
}

/** Copy: CMS → Pages → Resources; the questions: Shared sections → FAQ. */
export default async function ResourcesPage() {
  const [{ sections: s }, shared, site] = await Promise.all([assertPublished("resources"), getShared(), getSite()]);
  const faqs = shared.faq?.items ?? [];
  const contact = { email: site.company_email };

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        <PageHero
          crumbs={[{ label: "Resources" }]}
          title={<Lines text={s.hero!.title} />}
          intro={s.hero!.intro}
                  />

        {/* Resource cards */}
        {s.cards && s.cards.items.length > 0 && (
        <section className="px-gutter-x">
          {/* Was: gap-10 md:grid-cols-3 md:gap-8. QA: 1 per row up to 768px, 2 per row up to 1024px, 3 above. */}
          <ul className="mx-auto grid max-w-[1650px] gap-10 min-[769px]:grid-cols-2 min-[769px]:gap-8 min-[1025px]:grid-cols-3">
            {/* Was: s.cards.items.map((r) => ( */}
            {s.cards.items.map((r, i) => (
              <li key={r.title}>
                <Link href={r.href} className="group flex h-full flex-col overflow-hidden rounded-[33px] bg-sand text-forest shadow-[0_4px_120px_rgba(0,0,0,0.35)]">
                  <div className="relative m-3 aspect-[4/3] overflow-hidden rounded-[24px]">
                    <Image src={r.image || img("capabilities-formulation.jpg")} alt="" fill sizes="(min-width: 1025px) 33vw, (min-width: 769px) 50vw, 100vw" loading={i === 0 ? "eager" : "lazy"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute top-4 left-4 rounded-[10px] bg-forest/85 px-4 py-2 text-[13px] tracking-[0.08em] text-white uppercase">
                      {r.kind}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-4 px-[clamp(16px,1.4584vw,28px)] pt-[clamp(16px,1.0417vw,20px)] pb-[clamp(18px,1.6667vw,32px)]">
                    <h2 className="font-valturin text-[clamp(1.75rem,2.2vw,2.5rem)] leading-[0.95] uppercase">{r.title}</h2>
                    <p className="text-[clamp(16px,0.8855vw,17px)] leading-[1.45]">{r.body}</p>
                    <span className="mt-auto flex items-center gap-[10px] pt-4 text-[15px]">
                      {r.cta}
                      <Image
                        src={img("arrow-right-dark.svg")}
                        alt=""
                        width={25.5}
                        height={7.36}
                        className="h-[7.36px] w-[25.5px] transition-transform duration-300 group-hover:translate-x-1.5"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        )}

        {/* FAQ */}
        {s.faq && faqs.length > 0 && (
        <section id="faq" className="scroll-mt-10 px-gutter-x pt-[clamp(96px,10vw,180px)]">
          {/* Was: lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]. QA: on wide screens "QUESTIONS," was wider than the 520px column and
              broke as "QUESTION / S,"; the heading column now grows with the viewport (≈690px at 1920). QA 1024: the two
              columns were cramped, so they stack up to 1024px. */}
          <div className="mx-auto grid max-w-[1650px] gap-[clamp(56px,5vw,96px)] min-[1025px]:grid-cols-[minmax(0,clamp(440px,36vw,720px))_minmax(0,1fr)]">
            <div>
              <SectionHeading layout="left" eyebrow={s.faq.eyebrow} title={<Lines text={s.faq.title} />} />
              <p className="mt-[clamp(18px,1.6667vw,32px)] max-w-[440px] text-body text-white/85">
                {s.faq.help}{" "}
                <a href={`mailto:${contact.email}`} className="underline hover:text-mint">
                  {contact.email}
                </a>
                .
              </p>
              <Image
                src={img("about-leaves.svg")}
                alt=""
                aria-hidden
                width={515}
                height={266}
                // Was: … lg:block (shown from 1024); now only with the two-column layout
                className="mt-[clamp(31px,2.9167vw,56px)] hidden h-auto w-[clamp(224px,16.6667vw,320px)] rotate-[7.64deg] min-[1025px]:block"
              />
            </div>
            <Faq items={faqs} />
          </div>
        </section>
        )}

        {s.contact && <Contact />}
      </main>
      <SiteFooter overlap={!!s.contact} />
    </>
  );
}
