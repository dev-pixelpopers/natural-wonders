import type { Metadata } from "next";
import Image from "next/image";
import { CircleBadge, PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CapabilityExplorer } from "@/components/sections/CapabilityExplorer";
import { Contact } from "@/components/sections/Contact";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { CornerCard } from "@/components/ui/CornerCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { pillars } from "@/data/content";
import { privateLabelSteps, stats } from "@/data/pages";
import { withSeo } from "@/lib/site";

export const metadata: Metadata = withSeo({
  title: "Capabilities",
  description:
    "custom formulation, brand design, sourcing, manufacturing, quality control and fulfillment: the integrated capabilities behind Natural Wunderz.",
}, "/capabilities");

export default function CapabilitiesPage() {
  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        <PageHero
          crumbs={[{ label: "Capabilities" }]}
          title={
            <>
              Capabilities Behind
              <br />
              the Brands.
            </>
          }
          intro="From the first formula to the final shipment, every step happens with us. Integrated development, branding, sourcing, manufacturing and fulfillment let us launch quickly with quality, value and shelf appeal."
          // aside={<CircleBadge href="#explore" label="Explore What We Do" />}
        />

        <section id="explore" className="relative scroll-mt-10">
          <CapabilityExplorer />
        </section>

        {/* Proof points */}
        <section className="px-gutter-x pt-[clamp(96px,10vw,180px)]">
          <ul className="mx-auto grid max-w-[1400px] grid-cols-2 gap-[clamp(18px,1.6667vw,32px)] lg:grid-cols-4">
            {stats.map((s, i) => (
              // Was: <li key={s.label} style={{ rotate: `${[-3, -1, 1, 3][i]}deg` }}>
              // Tilt moved into --tilt so a class can switch it off: flat at 1024 and below, tilted above.
              <li
                key={s.label}
                className="rotate-(--tilt) max-[1025px]:rotate-none"
                style={{ "--tilt": `${[-3, -1, 1, 3][i]}deg` } as React.CSSProperties}
              >
                <CornerCard className="h-full" corner={40}>
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-4 py-[clamp(22px,2.0834vw,40px)] text-center text-white">
                    <p className="font-valturin text-[clamp(3rem,5vw,5.5rem)] leading-[0.9]">
                      {s.value}
                      <span className="text-[0.4em] text-mint">{s.suffix}</span>
                    </p>
                    <p className="text-[14px] tracking-[0.08em] uppercase">{s.label}</p>
                  </div>
                </CornerCard>
              </li>
            ))}
          </ul>
        </section>

        {/* Process */}
        <section className="px-gutter-x pt-[clamp(96px,10vw,180px)]">
          <SectionHeading
            eyebrow="How We Work"
            title="One Partner, Concept to Shelf."
            body="A single connected process keeps the original idea intact and the timeline short."
          />
          <div className="mt-[clamp(44px,4.1667vw,80px)]">
            <ProcessSteps steps={privateLabelSteps} />
          </div>
        </section>

        {/* Why it matters */}
        <section className="px-gutter-x pt-[clamp(96px,10vw,180px)]">
          <div className="mx-auto max-w-[1650px] rounded-[33px] bg-sand px-[clamp(24px,3.3334vw,64px)] py-[clamp(64px,5vw,96px)] text-forest">
            <SectionHeading tone="dark" layout="split" title="Why Integrated Matters." body="When the people who formulate a product also make it, decisions happen faster and quality stays consistent." />
            <ul className="mt-[clamp(35px,3.3334vw,64px)] grid gap-[clamp(22px,2.0834vw,40px)] sm:grid-cols-2 lg:grid-cols-5">
              {pillars.map((p) => (
                <li key={p.label} className="flex flex-col items-center gap-[clamp(16px,1.0417vw,20px)] text-center">
                  <span className="flex size-[clamp(77px,5.7292vw,110px)] items-center justify-center rounded-full bg-sage">
                    <Image
                      src={p.icon}
                      alt=""
                      // width={70}
                      // height={70}
                      // className="size-[70px] object-contain"
                      // Icon files are squashed (1024×572); fill a 113:110 box like the home page so they look right.
                      width={113}
                      height={110}
                      className="h-[clamp(48px,3.5417vw,68px)] w-[clamp(49px,3.6459vw,70px)] object-fill [filter:invert(1)_brightness(2)]"
                    />
                  </span>
                  <p className="max-w-[220px] font-valturin text-[clamp(17px,1.25vw,24px)] leading-[0.95] uppercase">{p.label}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Contact
          title="Put Our Capabilities to Work."
          intro="Have a product idea, a range to scale or a launch to accelerate? Tell us what you need and our team will recommend the right path."
          defaultInterest="private-label"
        />
      </main>
      <SiteFooter />
    </>
  );
}
