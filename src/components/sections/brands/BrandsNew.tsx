"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef, useState } from "react";
import Link from "next/link";
import type { Brand } from "@/lib/content";
import { Lines } from "@/components/ui/Lines";
import { img } from "@/lib/design";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Resting tilt per card (deg), alternating so the row feels hand-placed. */
const TILTS = [-3, 2, -2, 3];


/** Seconds between each card's entrance. */
const STAGGER = 0.2;

function BrandTile({
  brand,
  index,
  active,
  onToggle,
  button,
}: {
  brand: Brand;
  index: number;
  active: boolean;
  onToggle: () => void;
  button: string;
}) {
  // The brand's main photo (last layer is the front-most one in the old card)
  const photo = brand.layers[brand.layers.length - 1].src;
  // A brand without a page of its own (CMS → Brands → Brand page) links to the brands overview.
  const href = brand.detail ? `/brands/${brand.slug}` : "/brands";

  return (
    <Link
      href={href}
      aria-label={`Explore ${brand.titleLines.join(" ")}`}
      data-brand-tile
      data-active={active}
      // Was:
      // onClick={(e) => {
      //   // Tap toggles the overlay on touch screens; links inside still navigate
      //   if ((e.target as HTMLElement).closest("a")) return;
      //   onToggle();
      // }}
      // (the tile itself is the <a>, so closest("a") always matched: a tap navigated straight away and the story never showed)
      // Touch / no-hover screens: first tap opens the glass overlay, a tap on the open card goes to the brand page.
      // Phones (below sm) show the story and button on the card itself, so a tap goes straight to the brand page.
      onClick={(e) => {
        // Was: if (active || window.matchMedia("(hover: hover)").matches) return;
        if (active || window.matchMedia("(hover: hover), (max-width: 639.98px)").matches) return;
        e.preventDefault();
        onToggle();
      }}
      // @container: the hover overlay below is sized in cqw (card width), so it fits the card at every size.
      // Was: aspect-[1/1] xl:aspect-[3/4]. Square cards narrower than ~420px can't fit the brand story, so phones and
      // small tablets keep 3:4; square from 960px (two ~440px cards per row) until the four-in-a-row layout at xl.
      // Tilt moved from the inline style into --tilt so max-sm:rotate-none can flatten the cards on phones.
      className="@container group relative aspect-[3/4] min-[960px]:aspect-square xl:aspect-[3/4] rotate-(--tilt) max-sm:rotate-none cursor-pointer overflow-hidden rounded-[24px] border-[3px] border-white bg-cream shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] transition-[rotate,translate,box-shadow] duration-500 ease-out hover:z-10 hover:[rotate:0deg] hover:[translate:0_-10px] data-[active=true]:z-10 data-[active=true]:[rotate:0deg]"
      // Was: style={{ rotate: `${TILTS[index % TILTS.length]}deg` }}
      style={{ "--tilt": `${TILTS[index % TILTS.length]}deg` } as React.CSSProperties}
    >
      <Image
        src={photo}
        // Was: alt="" (the link's aria-label still names it for screen readers; alt is for image search)
        alt={`${brand.name} beauty and personal-care products`}
        fill
        // Was: sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 90vw". QA 1440–1024: photos looked blurry. The photos are
        // landscape (~1.8:1) but the cards are portrait/square with object-cover, so the photo is drawn at about
        // card height × 1.8 wide, far wider than the card; and 1024–1279 is two columns, not four. sizes now asks for that width.
        sizes="(min-width: 1280px) 60vw, (min-width: 960px) 90vw, (min-width: 640px) 120vw, 150vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        style={{ objectPosition: brand.photoPosition || "50% 50%" }}
      />

      {/* Default state: title + button, bottom right over a soft fade */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-forest via-forest/60 to-transparent transition-opacity duration-500 group-hover:opacity-0 group-focus-visible:opacity-0 group-data-[active=true]:opacity-0"
      />
      <div className="absolute inset-x-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(64,75,67,1)_100%)] bottom-0 flex flex-col items-start gap-4 p-[clamp(18px,1.6vw,28px)] transition-[opacity,translate] duration-500 group-hover:pointer-events-none group-hover:translate-y-3 group-hover:opacity-0 group-focus-visible:opacity-0 group-data-[active=true]:pointer-events-none group-data-[active=true]:opacity-0">
        {/* Same title as the overlay's heading below; hidden from assistive tech to avoid reading it twice */}
        <p aria-hidden className="font-valturin text-[clamp(30px,2.6vw,46px)] leading-[0.88] tracking-[-0.02em] text-cream uppercase">
          {brand.titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        {/* Phones only: no hover there, so the story and the button sit on the card and show it leads somewhere */}
        <p aria-hidden className="hidden text-[14px] leading-[1.45] text-cream/90 max-sm:line-clamp-3">{brand.description}</p>
        <span aria-hidden className="hidden items-center justify-center rounded-[30px] border border-cream/70 px-5 py-[10px] text-[14px] leading-[1.21] whitespace-nowrap text-cream max-sm:inline-flex">
          {button} →
        </span>
      </div>

      {/* Hover / tap state: frosted glass overlay with the full brand story */}
      {/* Overlay sizes were vw-based (gap 1.0417vw, padding 1.6vw, title 2.3vw, text 0.95vw, button 15px): the text overflowed the card below ~1600px.
          Now in cqw of the card's 338px content width at 1920, so every value equals the original there and shrinks with the card. */}
      {/* Was: <div className="pointer-events-none absolute inset-0 flex flex-col items-start justify-end gap-[clamp(14px,1.0417vw,20px)] rounded-[18px] border border-white/50 bg-white/45 p-[clamp(18px,1.6vw,28px)] text-left ..."> */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-start justify-end gap-[clamp(10px,5.9172cqw,20px)] rounded-[18px] border border-white/50 bg-white/45 p-[clamp(14px,8.2841cqw,28px)] text-left text-forest opacity-0 backdrop-blur-lg transition-[opacity,translate] duration-500 ease-out [translate:0_16px] group-hover:pointer-events-auto group-hover:opacity-100 group-hover:[translate:0_0] group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-focus-within:[translate:0_0] group-data-[active=true]:pointer-events-auto group-data-[active=true]:opacity-100 group-data-[active=true]:[translate:0_0]">
        {/* Was: text-[clamp(28px,2.3vw,40px)] */}
        <h3 className="font-valturin text-[clamp(22px,11.8344cqw,40px)] leading-[0.88] tracking-[-0.02em] uppercase">
          {brand.titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h3>
        {/* Was: text-[clamp(14px,0.95vw,16px)] */}
        <p className="text-[clamp(12px,4.7338cqw,16px)] leading-[1.45]">{brand.description}</p>
        <span className={`inline-flex items-center justify-center gap-[10px] rounded-[30px] border hover:border-forest px-[clamp(14px,7.3965cqw,25px)] py-[clamp(9px,4.4379cqw,15px)] text-[clamp(12px,4.4379cqw,15px)] leading-[1.21] whitespace-nowrap transition-[gap,background-color] duration-300 hover:bg-forest hover:text-white`}>{button}</span>
      </div>
    </Link>
  );
}

/** Brands section, v2: four tilted cards in a row that slide up once, with a glass hover overlay. */
export function BrandsNew({
  brands,
  heading,
  intro,
  button = "Explore Now",
}: {
  brands: Brand[];
  heading: string;
  intro: string;
  button?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Heading from the left, description from the right
        gsap
          .timeline({
            scrollTrigger: {
              trigger: headingRef.current,
              start: "top 75%",
              toggleActions: "play none none reverse",
            },
          })
          .from(headingRef.current, { x: -50, autoAlpha: 0, duration: 1, ease: "power3.out" })
          .from(descriptionRef.current, { x: 50, autoAlpha: 0, duration: 1, ease: "power3.out" }, "<0.15");

        // Cards: time-based (not scrubbed) slide-up, 0.2s apart, once the paragraph is reached
        gsap.from("[data-brand-tile]", {
          y: 160,
          autoAlpha: 0,
          duration: 1.1,
          ease: "power3.out",
          stagger: STAGGER,
          scrollTrigger: {
            trigger: descriptionRef.current,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    // Side padding was px-4 sm:px-[40px] md:px-[60px] lg:px-[80px]; now fluid, 80px at 1920
    <section ref={sectionRef} id="brands" className="relative isolate px-[clamp(16px,4.1667vw,80px)] pb-[clamp(80px,7vw,140px)]">
      {/* Cream stadium behind the heading; the card row overlaps its lower edge (was inset-x-[80px]) */}
      <div
        aria-hidden
        className="absolute inset-x-[clamp(16px,4.1667vw,80px)] top-0 -z-20 hidden rounded-[450px] bg-cream xl:block"
        style={{ bottom: "clamp(240px, 22vw, 420px)" }}
      />
      <Image
        src={img("brands-leaves.svg")}
        alt=""
        aria-hidden
        width={823}
        height={425}
        className="pointer-events-none absolute top-[clamp(260px,22vw,460px)] left-0 -z-10 hidden h-auto w-[25%] max-w-none xl:block"
      />

      <div className="relative mx-auto max-w-[1300px] px-6 pt-[clamp(48px,5vw,96px)] pb-12 text-forest xl:px-0 xl:pb-0">
        {/* Was lg (stadium, leaves and this shape switched at 1024); now xl, with the four-column row. Below xl the cards stack, so the cream shape only wraps the heading block */}
        <div aria-hidden className="absolute inset-0 -z-20 rounded-[40px] bg-cream xl:hidden" />
        <h2 ref={headingRef} className="font-valturin text-display uppercase text-center">
          <Lines text={heading} />
        </h2>
        <p ref={descriptionRef} className="mt-[clamp(20px,1.4584vw,28px)] mx-auto max-w-[820px] text-center text-lead">
          {intro}
        </p>
      </div>

      {/* Was: max-w-[1500px] ... lg:grid-cols-4. Width cap stays fixed (a vw cap shrank the cards); four columns now start at xl */}
      <div className="mx-auto mt-[clamp(48px,5vw,96px)] grid max-w-[1500px] grid-cols-1 gap-x-[clamp(16px,2vw,36px)] gap-y-[clamp(24px,2.0834vw,40px)] px-2 sm:grid-cols-2 xl:grid-cols-4">
        {brands.map((brand, i) => (
          <BrandTile
            key={brand.slug}
            brand={brand}
            index={i}
            active={active === i}
            onToggle={() => setActive((a) => (a === i ? null : i))}
            button={button}
          />
        ))}
      </div>
    </section>
  );
}
