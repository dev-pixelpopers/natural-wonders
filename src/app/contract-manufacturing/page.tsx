import type { Metadata } from "next";
import Image from "next/image";
import { CircleBadge, PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
import { Faq } from "@/components/sections/Faq";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { SharedCapabilities } from "@/components/sections/Shared";
import { CornerCard } from "@/components/ui/CornerCard";
import { Lines } from "@/components/ui/Lines";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { assertPublished, getShared, pageMetadata } from "@/lib/content";
import { img } from "@/lib/design";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("contract-manufacturing");
}

/** Copy: CMS → Pages → Contract Manufacturing; process steps and capabilities: Shared sections. */
export default async function PrivateLabelPage() {
  const [{ sections: s }, shared] = await Promise.all([assertPublished("contract-manufacturing"), getShared()]);
  const steps = shared.process?.items ?? [];

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        <PageHero
          crumbs={[{ label: "Contract Manufacturing" }]}
          title={<Lines text={s.hero!.title} />}
          intro={s.hero!.intro}
          aside={s.hero!.badge ? <CircleBadge href="#contact" label={s.hero!.badge} /> : undefined}
        />

        {/* Benefits */}
        {s.benefits && (
        <section className="px-gutter-x">
          <ul className="mx-auto grid max-w-[1500px] gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {s.benefits.items.map((b, i) => (
              // Was: <li key={b.title} style={{ rotate: `${[-4, -1.5, 1.5, 4][i]}deg` }} className="lg:[&:nth-child(2)]:-translate-y-6 lg:[&:nth-child(3)]:-translate-y-6">
              // Tilt moved into --tilt so a class can switch it off: flat at 1024 and below, tilted above.
              <li
                key={b.title}
                className="rotate-(--tilt) max-[1025px]:rotate-none lg:[&:nth-child(2)]:-translate-y-6 lg:[&:nth-child(3)]:-translate-y-6"
                style={{ "--tilt": `${[-4, -1.5, 1.5, 4][i % 4]}deg` } as React.CSSProperties}
              >
                <CornerCard className="h-full" corner={56}>
                  <div className="flex h-full flex-col items-center gap-[clamp(16px,1.0417vw,20px)] px-[clamp(16px,1.25vw,24px)] pt-[clamp(22px,2.0834vw,40px)] pb-[clamp(22px,2.0834vw,40px)] text-center text-white">
                    {/* <Image src={b.icon} alt="" width={113} height={110} className="h-[clamp(67px,5vw,96px)] w-auto" /> */}
                    {/* Same 113x110 box (and height) as the old PNGs, so the text below doesn't move; inside it the SVG is scaled
                        to the old icon's visible size, and brightness-0 invert turns its dark artwork white, as in Why Work With Us. */}
                    <span className="flex aspect-[113/110] h-[clamp(67px,5vw,96px)] shrink-0 items-center justify-center">
                      <Image
                        src={b.icon}
                        alt=""
                        width={113}
                        height={110}
                        className="object-contain brightness-0 invert"
                        style={{ width: `${b.iconScale * 100}%`, height: `${b.iconScale * 100}%` }}
                      />
                    </span>
                    <h2 className="font-valturin text-[clamp(20px,1.4584vw,28px)] leading-[0.92] uppercase">{b.title}</h2>
                    <p className="text-[clamp(16px,0.8855vw,17px)] leading-[1.45]">{b.body}</p>
                  </div>
                </CornerCard>
              </li>
            ))}
          </ul>
        </section>
        )}

        {/* Process */}
        {s.process && steps.length > 0 && (
        <section className="px-gutter-x pt-[clamp(96px,10vw,180px)]">
          <SectionHeading eyebrow={s.process.eyebrow} title={<Lines text={s.process.title} />} body={s.process.body} />
          <div className="mt-[clamp(44px,4.1667vw,80px)]">
            <ProcessSteps steps={steps} />
          </div>
        </section>
        )}

        {/* Categories on the cream stadium */}
        {/* <section className="relative isolate mt-[clamp(96px,10vw,180px)] px-4 sm:px-[108px]">
          <div aria-hidden className="absolute inset-x-4 inset-y-0 -z-10 rounded-[clamp(60px,12vw,450px)] bg-cream sm:inset-x-[108px]" />
          <div className="mx-auto max-w-[1300px] px-2 py-[clamp(72px,8.96vw,172px)] sm:px-10">
            <SectionHeading
              tone="dark"
              layout="split"
              eyebrow="What We Make"
              title="Formulas Ready for Your Label."
              body="Start from our library of proven formulas or develop something new. We cover the categories shoppers buy every week."
            />
            <ul className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => (
                <li key={c.slug} className="overflow-hidden rounded-[33px] border-[10px] border-forest bg-forest">
                  <div className="relative aspect-[377/420] overflow-hidden rounded-[24px]">
                    <Image src={c.image} alt="" width={2752} height={1536} sizes="600px" className="absolute max-w-none" style={c.crop} />
                  </div>
                  <h3 className="px-4 pt-5 pb-3 text-center font-valturin text-[26px] leading-[0.9] text-white uppercase">{c.title}</h3>
                </li>
              ))}
            </ul>
            <div className="mt-14 flex justify-center">
              <PillLink href="/products">See All Categories</PillLink>
            </div>
          </div>
        </section> */}

        {s.capabilities && <SharedCapabilities />}

        {s.faq && s.faq.items.length > 0 && (
          <section className="px-gutter-x pt-[clamp(96px,10vw,180px)]">
            <SectionHeading eyebrow={s.faq.eyebrow} title={<Lines text={s.faq.title} />} />
            <div className="mx-auto mt-[clamp(35px,3.3334vw,64px)] max-w-[1100px]">
              <Faq items={s.faq.items} />
            </div>
          </section>
        )}

        <Image
          src={img("about-leaves.svg")}
          alt=""
          aria-hidden
          width={515}
          height={266}
          className="mx-auto mt-[clamp(72px,8vw,140px)] h-auto w-[min(380px,50vw)] rotate-[7.64deg]"
        />

        {s.contact && <Contact title={s.contact.title} intro={s.contact.intro} defaultInterest="private-label" />}
      </main>
      <SiteFooter overlap={!!s.contact} />
    </>
  );
}
