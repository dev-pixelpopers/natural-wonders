import type { Metadata } from "next";
import Image from "next/image";
import { CircleBadge, PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
import { SharedReach, SharedWhyBrands } from "@/components/sections/Shared";
import { Lines } from "@/components/ui/Lines";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { assertPublished, getShared, pageMetadata } from "@/lib/content";
import { img } from "@/lib/design";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("about");
}

/** Copy: CMS → Pages → About Us (stats: Shared sections → Stats). */
export default async function AboutPage() {
  const [{ sections: s }, shared] = await Promise.all([assertPublished("about"), getShared()]);
  const stats = shared.stats?.items ?? [];

  return (
    // Was: <> … </>. QA: the Reach arc (3568px tall at 1920) hung below the footer, leaving an empty band under it.
    // overflow-clip here trims anything past the footer without clipping the contact form's overhang into the footer.
    <div className="overflow-clip">
      <main className="relative overflow-x-clip bg-forest">
        <PageHero
          crumbs={[{ label: "About Us" }]}
          title={<Lines text={s.hero!.title} />}
          intro={s.hero!.intro}
          // aside={<CircleBadge href="#story" label="Read Our Story" />}
        />

        {/* Story: masked photo with copy, mirroring the homepage Capabilities layout */}
        {s.story && (
        <section id="story" className="relative scroll-mt-10 px-gutter-x pt-[clamp(40px,3.125vw,60px)]">
          {/* grid-cols-1 (minmax(0,1fr)): the stacked column can't grow past the screen, so the photo's max-w-full holds on phones */}
          {/* Was: lg:grid-cols-[…] (side by side from 1024). QA 1024: the photo shrank to a thumbnail next to the copy, so it now stacks up to 1025px. */}
          <div className="mx-auto grid max-w-[1650px] grid-cols-1 items-center gap-[clamp(64px,4.8438vw,93px)] min-[1026px]:grid-cols-[minmax(0,1fr)_minmax(0,720px)]">
            {/* Below 1025px the photo is 50vh tall: the wrapper gets the matching width (50vh × 773/736), so the photo keeps its
                ratio (the mask isn't stretched) and the leaf below stays on its corner. max-w-full keeps it inside narrow phones. */}
            {/* Was: <div className="relative"> */}
            <div className="relative max-[1025px]:mx-auto max-[1025px]:w-[calc(50vh*773/736)] max-[1025px]:max-w-full">
              {/* Was: className="relative aspect-[773/736] overflow-hidden max-[1025px]:height-[50vh]" (height-[…] isn't a Tailwind class, so it did nothing) */}
              <div
                className="relative aspect-[773/736] overflow-hidden"
                style={{
                  maskImage: `url(${img("capabilities-mask.svg")})`,
                  maskSize: "100% 100%",
                  maskRepeat: "no-repeat",
                }}
              >
                <Image
                  src={s.story.image || img("portfolio-papaya-lotion.jpg")}
                  alt={s.story.image_alt}
                  fill
                  sizes="(min-width: 1024px) 800px, 100vw"
                  // Performance: on phones this photo is in the first screen and was the LCP element, but lazy-loaded
                  // (fetched only after layout). Eager so it downloads with the page. (Was: no loading prop = lazy.)
                  loading="eager"
                  className="object-cover object-[78%_50%]"
                />
              </div>
              <Image
                src={img("capabilities-leaves.svg")}
                alt=""
                aria-hidden
                width={500}
                height={259}
                className="pointer-events-none absolute top-[88.86%] left-[88.75%] z-10 h-auto w-[54%] max-w-none -translate-1/2 rotate-[-11.57deg]"
              />
            </div>

            <div>
              <SectionHeading layout="left" eyebrow={s.story.eyebrow} title={<Lines text={s.story.title} />} />
              <div className="relative mt-[clamp(28px,2.6042vw,50px)]">
                <div aria-hidden className="absolute -top-[25px] left-0 hidden h-[2px] w-[clamp(140px,10.4167vw,200px)] bg-linear-to-r from-forest to-white min-[1026px]:block" />
                <div className="ml-auto flex min-w-[120]:max-w-[565px] flex-col gap-[clamp(16px,1.25vw,24px)] text-body text-white min-[1026px]:text-right">
                  {s.story.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Stats */}
        {s.stats && stats.length > 0 && (
        <section className="px-gutter-x pt-[clamp(96px,10vw,180px)]">
          <ul className="mx-auto grid max-w-[1650px] grid-cols-2 gap-y-[clamp(31px,2.9167vw,56px)] border-y border-white/15 py-[clamp(56px,4.1667vw,80px)] lg:grid-cols-4">
            {stats.map((s, i) => (
              <li key={s.label} className={`flex flex-col items-center px-4 text-center ${i > 0 ? "lg:border-l lg:border-white/15" : ""}`}>
                <p className="font-valturin text-[3rem] leading-[0.9] min-[420px]:text-[clamp(4rem,6vw,7.5rem)] tracking-[-0.02em] text-cream">
                  {s.value}
                  <span className="ml-1 align-top text-[0.32em] text-mint">{s.suffix}</span>
                </p>
                <p className="mt-4 max-w-[220px] text-[16px] leading-[1.35] tracking-[0.04em] text-sage-pale uppercase">{s.label}</p>
              </li>
            ))}
          </ul>
        </section>
        )}

        {s.why_brands && <SharedWhyBrands />}

        {/* Values on the cream stadium from the homepage Brands section */}
        {s.values && (
        <section className="relative isolate px-[clamp(16px,5.625vw,108px)]">
          <div aria-hidden className="absolute inset-x-[clamp(16px,5.625vw,108px)] inset-y-0 -z-10 rounded-[clamp(60px,12vw,450px)] bg-cream" />
          <Image
            src={img("brands-leaves.svg")}
            alt=""
            aria-hidden
            width={823}
            height={425}
            className="pointer-events-none absolute right-[8%] bottom-[-60px] -z-10 h-auto w-[34%] max-w-none opacity-80"
          />
          <div className="mx-auto max-w-[1300px] px-[clamp(8px,2.0834vw,40px)] py-[clamp(72px,8.96vw,172px)]">
            <SectionHeading
              tone="dark"
              layout="split"
              centerStacked
              eyebrow={s.values.eyebrow}
              title={<Lines text={s.values.title} />}
              body={s.values.body}
            />
            <ul className="mt-[clamp(64px,5vw,96px)] grid gap-px overflow-hidden rounded-[33px] bg-forest/15 sm:grid-cols-2">
              {s.values.items.map((v, i) => (
                <li key={v.title} className="flex flex-col gap-[clamp(16px,1.0417vw,20px)] bg-sand p-[clamp(32px,2.5vw,48px)] text-forest">
                  <span className="text-[14px] tracking-[0.12em] text-sage-ink">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="font-valturin text-[clamp(2rem,2.8vw,3.25rem)] leading-[0.9] uppercase">{v.title}</h3>
                  <p className="max-w-[420px] text-[clamp(16px,0.9375vw,18px)] leading-[1.45]">{v.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        )}

        {/* Timeline */}
        {s.journey && (
        <section className="px-gutter-x pt-[clamp(96px,10vw,180px)]">
          <SectionHeading eyebrow={s.journey.eyebrow} title={<Lines text={s.journey.title} />} />
          <div className="relative mx-auto mt-[clamp(44px,4.1667vw,80px)] max-w-[1650px]">
          <div aria-hidden className="absolute top-[clamp(39px,2.9167vw,56px)] right-0 left-0 hidden h-px bg-linear-to-r from-transparent via-sage-line to-transparent md:block" />
          <ol className="relative grid gap-12 md:grid-cols-4 md:gap-8">
            {s.journey.items.map((m) => (
              <li key={m.year} className="relative flex flex-col items-center text-center">
                <span className="relative flex size-[clamp(78px,5.8334vw,112px)] items-center justify-center font-valturin text-[clamp(17px,1.25vw,24px)] text-cream bg-forest">
                  <Image src={img("circle-dashed-sm.png")} alt="" fill sizes="112px" />
                  <span className="relative">{m.year}</span>
                </span>
                <p className="mt-[clamp(16px,1.25vw,24px)] max-w-[300px] text-[clamp(16px,0.9375vw,18px)] leading-[1.45] text-white">{m.text}</p>
              </li>
            ))}
          </ol>
          </div>
        </section>
        )}

        {s.reach && <SharedReach />}
        {s.contact && <Contact />}
      </main>
      <SiteFooter overlap={!!s.contact} />
    </div>
  );
}
