"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import type { pillars as builtInPillars } from "@/data/content";
import { Lines } from "@/components/ui/Lines";

export type Pillar = (typeof builtInPillars)[number];
import { cq, DECK_QUERY, img } from "@/lib/design";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Pillar card internals scale from its 276px Figma width. */
const u = (px: number) => cq(px, 276);
/** The fan is laid out on the 1920px Figma frame. */
const f = (px: number) => cq(px, 1920);

const CORNERS = ["-top-[2px] -left-[2px]", "-top-[2px] -right-[2px]", "-bottom-[2px] -left-[2px]", "-bottom-[2px] -right-[2px]"];

/** Outer cards sit behind inner ones; the centre card is on top. */
const STACKING = ["z-10", "z-20", "z-30", "z-20", "z-10"];
const CENTER = 2;
/** Label size/width of the side cards: below lg there's no fan, so the centre card uses these too. */
const BASE_SIZE = 25;
const BASE_LABEL_WIDTH = 228;

/** Phone deck: angle (deg) on the arc where a card enters (right) and leaves (left), as in Answers Wellness "Why Our Supplements Differ". */
const ARC_ANGLE = 70;
/** Scroll per card on phones (vh): the section is 100vh + this per card. */
const DECK_STEP_VH = 70;

/** CSS-variable pose of a fan position (what the `lg:` translate/rotate utilities read). */
const pose = (pillars: Pillar[], i: number) => {
  // The fan is designed for five cards; extra ones (added in the CMS) stack on the centre.
  const p = pillars[i] ?? pillars[CENTER] ?? { x: 0, y: 0, rotate: 0 };
  return { "--x": f(p.x), "--y": f(p.y), "--r": `${p.rotate}deg` };
};

// Was: function PillarCard({ label, icon, iconScale, size, labelWidth, rotate, withLeaves }: (typeof pillars)[number] & { withLeaves: boolean }) {
function PillarCard({ label, icon, iconScale, size, labelWidth, withLeaves }: Pillar & { withLeaves: boolean }) {
  return (
    <div className="relative isolate aspect-[276/294] w-full">
      {/* Mint corner accents peeking out from behind the card */}
      {CORNERS.map((pos) => (
        <span key={pos} aria-hidden className={`absolute -z-10 bg-mint ${pos}`} style={{ width: u(60), height: u(60) }} />
      ))}
      <div className="flex h-full flex-col items-center bg-sage" style={{ paddingTop: u(39), paddingBottom: u(16) }}>
        {/* <Image src={icon} alt="" width={113} height={110} className="object-fill" style={{ width: u(113), height: u(110) }} /> */}
        {/* Same 113x110 box as the old PNGs, so the label below doesn't move. Inside it the SVG is scaled
            (iconScale) to the old icon's visible size; object-contain keeps its own proportions, and
            brightness-0 invert turns the dark #64726B artwork white, as the PNG icons were. */}
        <span className="flex shrink-0 items-center justify-center" style={{ width: u(113), height: u(110) }}>
          <Image
            src={icon}
            alt=""
            width={113}
            height={110}
            className="object-contain brightness-0 invert"
            style={{ width: u(113 * iconScale), height: u(110 * iconScale) }}
          />
        </span>
        <div className="flex flex-1 items-center">
          {/* Text on the tilted desktop cards looks softer than the upright centre card: rotated text can't be
              snapped to the pixel grid on standard (1x) screens. A hairline stroke in the text colour gives the
              thin Valturin strokes back their weight (it doesn't make them sharper). Desktop only: below lg the
              cards aren't rotated. Ruled out: will-change, text-rendering, rounding to whole pixels. */}
          {/* Was: className="... uppercase " style={{ fontSize: u(size), width: u(labelWidth) }}
              Below lg (grid, no centre-of-fan card) every label uses the side-card size; the fan's sizes apply from lg. */}
          <p
            className="w-(--lw) text-center font-valturin text-(length:--fs) leading-[0.9] tracking-[-0.02em] text-white uppercase lg:w-(--lw-lg) lg:text-(length:--fs-lg)"
            style={
              {
                "--fs": u(Math.min(size, BASE_SIZE)),
                "--lw": u(Math.min(labelWidth, BASE_LABEL_WIDTH)),
                "--fs-lg": u(size),
                "--lw-lg": u(labelWidth),
              } as CSSProperties
            }
          >
            {label}
          </p>
        </div>
      </div>
      {withLeaves && (
        <Image
          src={img("leaves-small.svg")}
          alt=""
          aria-hidden
          width={91}
          height={47}
          // Was: className="absolute left-1/2 -translate-x-1/2 rotate-[7.64deg]" (the leaf marks the fan's centre card, so desktop only)
          className="absolute left-1/2 hidden -translate-x-1/2 rotate-[7.64deg] lg:block"
          style={{ top: u(253), width: u(91), height: u(47) }}
        />
      )}
    </div>
  );
}

export function WhyBrands({ heading, intro, pillars }: { heading: string; intro: string; pillars: Pillar[] }) {
  const trackRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(trackRef);
      const heading = q("[data-why-heading]");
      const intro = q("[data-why-intro]");
      const outro = q("[data-why-outro]");
      const arc = q("[data-why-arc]");
      const cards = q<HTMLElement>("[data-pillar]");

      const hiddenHeading = { clipPath: "inset(0% 0% 100% 0%)" };
      const shownHeading = { clipPath: "inset(0% 0% 0% 0%)" };

      const mm = gsap.matchMedia();

      // Desktop: one scrubbed sequence while the sticky stage holds the section in view.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "power2.out", duration: 1 },
          scrollTrigger: {
            trigger: trackRef.current,
            start: "top 50%",
            end: "bottom bottom",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        // Side cards stay hidden until their turn so they never show before the centre card.
        gsap.set(cards.filter((_, i) => i !== CENTER), { autoAlpha: 0 });

        // 1. Heading wipes in from the top
        tl.fromTo(heading, hiddenHeading, { ...shownHeading, ease: "power2.inOut" })
          // 2. First description
          .fromTo(intro, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0 }, "-=0.3")
          // 3. Arc draws left to right
          .fromTo(
            arc,
            { clipPath: "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power1.inOut" },
          )
          // 4. Centre card rises from below the viewport (GSAP `y` lives on `transform`,
          //    separate from the `translate`/`rotate` properties the CSS variables drive)
          .fromTo(cards[CENTER], { y: () => window.innerHeight }, { y: 0, duration: 1.2, ease: "power3.out" }, "-=0.6");

        // 5 & 6. Each pair fans out from the card in front of it
        // [card, card it emerges from]
        const pairs: [number, number][][] = [
          [[1, CENTER], [3, CENTER]],
          [[0, 1], [4, 3]],
        ];
        pairs.forEach((pair, step) => {
          const label = `fan${step}`;
          tl.addLabel(label, step === 0 ? "-=0.1" : "-=0.35");
          pair.forEach(([i, from]) => {
            if (!cards[i]) return;
            tl.set(cards[i], { autoAlpha: 1 }, label).fromTo(
              cards[i],
              pose(pillars, from),
              { ...pose(pillars, i), duration: 1, ease: "power3.out" },
              label,
            );
          });
        });

        // 7. Closing description once the fan has settled
        tl.fromTo(outro, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0 }, "-=0.2")
          // Hold the finished layout briefly before the stage releases
          .to({}, { duration: 0.4 });
      });

      const reveal = (targets: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars, trigger: Element) =>
        gsap.fromTo(targets, from, {
          ...to,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: { trigger, start: "top 85%", toggleActions: "play none none reverse" },
        });

      // Tablet: plain grid, each block reveals as it scrolls into view.
      // Was: mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => { (phones now have the deck below)
      mm.add("(min-width: 600px) and (max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
        reveal(heading, hiddenHeading, shownHeading, heading[0]);
        reveal(intro, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0 }, intro[0]);
        reveal(cards, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: 0.1 }, cards[0]);
        reveal(outro, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0 }, outro[0]);
      });

      // Phones: heading and intro stay put on a sticky stage while the cards come in one at a time along an
      // arc, rotating as they travel: in from the right, settle in the centre, out to the left as the next
      // one arrives. The last card stays. (deck: classes stack the cards in one spot.)
      mm.add(DECK_QUERY, () => {
        reveal(heading, hiddenHeading, shownHeading, heading[0]);
        reveal(intro, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0 }, intro[0]);

        // Arc of radius R: angle 0 is the centre; the card rises and turns as the angle grows either way.
        const place = (card: HTMLElement, angle: number) => {
          const R = window.innerWidth * 0.9;
          const rad = (angle * Math.PI) / 180;
          gsap.set(card, {
            x: Math.sin(rad) * R,
            y: (Math.cos(rad) - 1) * R * 0.5,
            rotation: angle * 0.4,
            autoAlpha: 1 - Math.min(Math.abs(angle) / ARC_ANGLE, 1),
          });
        };
        const states = cards.map(() => ({ angle: ARC_ANGLE }));
        cards.forEach((card) => place(card, ARC_ANGLE));

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: trackRef.current,
            start: "top 60%",
            end: "bottom bottom",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        cards.forEach((card, i) => {
          const update = () => place(card, states[i].angle);
          const at = i * 2;
          tl.to(states[i], { angle: 0, duration: 1, ease: "power2.out", onUpdate: update }, at);
          if (i < cards.length - 1) {
            tl.to(states[i], { angle: -ARC_ANGLE, duration: 0.8, ease: "power2.in", onUpdate: update }, at + 1.2);
          }
        });
        // A beat with the last card in place before the stage scrolls away
        tl.to({}, { duration: 0.6 });

        return () => gsap.set(cards, { clearProps: "transform,opacity,visibility" });
      });

      return () => mm.revert();
    },
    { scope: trackRef },
  );

  return (
    // Tall scroll track on desktop; its extra height is the distance the sequence is scrubbed over
    // Phones (deck:): a scroll track too, 100vh plus DECK_STEP_VH per card, with the stage stuck to the top
    <section
      ref={trackRef}
      className="relative isolate lg:h-[350vh] deck:h-(--deck-h)"
      style={{ "--deck-h": `${100 + pillars.length * DECK_STEP_VH}vh` } as CSSProperties}
    >
      <div className="px-4 pt-[clamp(64px,6.5105vw,125px)] pb-[clamp(80px,7.9167vw,152px)] deck:sticky deck:top-0 deck:flex deck:h-svh deck:flex-col deck:justify-center deck:overflow-hidden deck:pt-10 deck:pb-10 lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:overflow-hidden lg:py-[min(6vh,80px)]">
        <h2
          data-why-heading
          className="mx-auto max-w-[1426px] text-center font-valturin text-display text-white uppercase leading-[1]"
        >
          <Lines text={heading} />
        </h2>
        {/* max-sm:w-full: at 55% the intro was a narrow column on phones */}
        <p
          data-why-intro
          className="mx-auto mt-[clamp(28px,2.6042vw,50px)] max-w-[1049px] w-[55%] max-sm:w-full text-center text-body text-white lg:mt-[min(50px,3.5vh)]"
        >
          {intro}
        </p>

        {/* Fan of pillars on large screens, a simple grid below */}
        {/* Was: className="@container relative mx-auto mt-[clamp(40px,4.1146vw,79px)] w-full max-w-[1920px] lg:mt-[min(79px,5vh)]"
            QA 1280: on short laptop screens the outer fan cards ran past the bottom of the 100vh stage and were cut off.
            The fan is ~0.27 × its width tall, so from lg its width is also capped by the viewport height (all card sizes
            are container units, so the whole fan scales down together). */}
        <div className="@container relative mx-auto mt-[clamp(40px,4.1146vw,79px)] w-full max-w-[1920px] lg:mt-[min(79px,5vh)] lg:max-w-[min(1920px,max(640px,calc((100svh-330px)*3.6)))]">
          {/* Arc the fan sits on, positioned against the 1920px frame */}
          <Image
            data-why-arc
            src={img("arc-line.svg")}
            alt=""
            aria-hidden
            width={2378}
            height={1189}
            className="pointer-events-none absolute -z-10 hidden max-w-none -translate-x-1/2 lg:block"
            style={{ top: f(150), left: `calc(50% + ${f(12)})`, width: f(2378), height: f(1189) }}
          />

          {/* Was: <ul className="grid grid-cols-2 gap-[clamp(20px,1.6667vw,32px)] sm:grid-cols-3 lg:grid-cols-1 lg:justify-items-center lg:gap-0">
              Below lg: flex-wrap instead of grid, so a row that isn't full (3 + 2, or 2 + 2 + 1) sits in the centre. */}
          {/* deck: the cards share one grid cell; the phone animation moves them in and out of it */}
          <ul className="flex flex-wrap justify-center gap-(--gap) [--gap:clamp(20px,1.6667vw,32px)] deck:grid deck:grid-cols-1 deck:justify-items-center deck:gap-0 lg:grid lg:grid-cols-1 lg:justify-items-center lg:gap-0">
            {pillars.map((pillar, i) => (
              <li
                key={pillar.label}
                data-pillar
                // Below lg: two per row, three from sm (same widths the grid columns had)
                className={`@container relative ${STACKING[i] ?? "z-10"} w-[calc((100%-var(--gap))/2)] sm:w-[calc((100%-2*var(--gap))/3)] deck:w-[min(60vw,240px,34svh)] deck:[grid-area:1/1] lg:w-(--w) lg:translate-x-(--x) lg:translate-y-(--y) lg:rotate-(--r) lg:[grid-area:1/1]`}
                style={{ "--w": f(276), ...pose(pillars, i) } as CSSProperties}
              >
                <PillarCard {...pillar} withLeaves={i === CENTER} />
              </li>
            ))}
          </ul>
        </div>

        <p
          data-why-outro
          className="mx-auto mt-[clamp(40px,3.3334vw,64px)] max-w-[479px] deck:hidden text-center text-[clamp(16px,0.9375vw,18px)] leading-[1.35] text-white lg:mt-[min(126px,9vh)]"
        >
    
        </p>
      </div>
    </section>
  );
}
