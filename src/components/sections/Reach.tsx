
"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef, useState } from "react";
import { PillLink } from "@/components/ui/PillLink";
import type { retailers as builtInRetailers } from "@/data/content";

export type Retailer = (typeof builtInRetailers)[number];
import { img } from "@/lib/design";
import { MotionToggle } from "@/components/ui/MotionToggle";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STORES_FROM = 5000;

const formatStores = (n: number) => Math.round(n).toLocaleString("en-US");


const MARQUEE_DURATION = 40;

// Fixed px sizes, now fluid (same value at 1920, smaller on narrower screens):
// const LOGO_HEIGHT = 52;
// const LOGO_SLOT_WIDTH = 220;
// const LOGO_SLOT_HEIGHT = 80;
const LOGO_HEIGHT = "clamp(38px, 2.7084vw, 52px)";
const LOGO_SLOT_WIDTH = "clamp(160px, 11.4584vw, 220px)";
const LOGO_SLOT_HEIGHT = "clamp(58px, 4.1667vw, 80px)";

/** Company statement, store count, US map and retailer logos under one arched backdrop. */
export function Reach({
  statement,
  stores: STORES_TO,
  storesLabel,
  retailers,
}: {
  statement: string;
  stores: number;
  storesLabel: string;
  retailers: Retailer[];
}) {
  /**
   * Two identical halves allow the marquee to move by exactly 50%
   * for a seamless infinite loop.
   */
  const HALF = [...retailers, ...retailers];
  const TRACK = [...HALF, ...HALF];

  const sectionRef = useRef<HTMLElement>(null);
  // Logo marquee runs forever, so it needs a pause control (WCAG 2.2.2)
  const marqueeTween = useRef<gsap.core.Tween | null>(null);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [hasMarquee, setHasMarquee] = useState(false);

  useGSAP(
    () => {
      const q = gsap.utils.selector(sectionRef);
      const statement = q("[data-reach-statement]")[0];
      const stores = q<HTMLElement>("[data-reach-count]")[0];

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. Leaves, then statement
        gsap
          .timeline({
            scrollTrigger: {
              trigger: statement,
              start: "top 80%",
              end: "bottom 60%",
              scrub: 1,
            },
          })
          .fromTo(
            q("[data-reach-leaves]"),
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 1, ease: "none" },
          )
          .fromTo(
            q("[data-reach-copy]"),
            { autoAlpha: 0, y: 50 },
            { autoAlpha: 1, y: 0, duration: 1, ease: "power2.out" },
          );

        // 2. Store counter and caption
        const counter = { value: STORES_FROM };

        stores.textContent = formatStores(STORES_FROM);

        gsap
          .timeline({
            scrollTrigger: {
              trigger: q("[data-reach-figure]")[0],
              start: "top 80%",
              once: true,
            },
          })
          .to(counter, {
            value: STORES_TO,
            duration: 2,
            ease: "power2.out",
            onUpdate: () => {
              stores.textContent = formatStores(counter.value);
            },
          })
          .fromTo(
            q("[data-reach-caption]"),
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.8, ease: "power1.out" },
          );

        // 3. Endless right-to-left logo marquee
        marqueeTween.current = gsap.to(q("[data-reach-marquee]"), {
          xPercent: -50,
          duration: MARQUEE_DURATION,
          ease: "none",
          repeat: -1,
        });
        setHasMarquee(true);

        return () => {
          marqueeTween.current = null;
          setHasMarquee(false);
          stores.textContent = formatStores(STORES_TO);
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="relative isolate">
      {/* Arched Background */}
      <Image
        src={img("about-arc.svg")}
        alt=""
        aria-hidden
        width={3568}
        height={3568}
        // Was: "pointer-events-none absolute top-0 left-1/2 -z-10 size-[3568px] max-w-none -translate-x-1/2"
        className="pointer-events-none absolute top-0 left-1/2 -z-10 size-[clamp(1784px,185.833vw,3568px)] max-w-none -translate-x-1/2"
      />

      {/* Company Statement */}
      <div data-reach-statement>
        <Image
          data-reach-leaves
          src={img("about-leaves.svg")}
          alt=""
          aria-hidden
          width={515}
          height={266}
          className="mx-auto mt-[clamp(64px,6.5625vw,126px)] h-auto w-[min(515px,60vw)] rotate-[7.64deg]"
        />

        <p
          data-reach-copy
          className="mx-auto mt-[clamp(28px,2.8125vw,54px)] max-w-[1647px] px-4 text-center font-valturin text-statement text-white capitalize"
        >
          {statement}
        </p>
      </div>

      {/* Store Counter */}
      {/* Below 600px the caption (0.0644em, ~6px there) was unreadable inside the "0": it now sits under the number,
          bigger, so the box drops its fixed height and stacks */}
      <div
        data-reach-figure
        className="relative mt-[clamp(48px,9.2188vw,177px)] flex h-[0.8644em] items-center justify-center font-valturin text-mega text-white max-[599.98px]:h-auto max-[599.98px]:flex-col"
      >
        <p className="leading-[1.48] max-[599.98px]:leading-[1]">
          <span className="sr-only">
            {formatStores(STORES_TO)} {storesLabel}
          </span>

          <span data-reach-count aria-hidden>
            {formatStores(STORES_TO)}
          </span>
        </p>

        <p
          data-reach-caption
          aria-hidden
          className="absolute top-[0.3085em] left-[87%] -translate-x-1/2 leading-none max-[599.98px]:static max-[599.98px]:mt-3 max-[599.98px]:translate-x-0"
        >
          <span className="block text-[0.0644em] leading-[1.48] tracking-[-0.02em] whitespace-nowrap max-[599.98px]:text-[22px] max-[599.98px]:tracking-[0.04em]">
            {storesLabel}
          </span>
        </p>
      </div>

      {/* US Map */}
      {/* 
      <Image
        src={img("us-map.svg")}
        alt="Map of the United States with pins marking retail locations"
        width={1434}
        height={969}
        className="relative mx-auto -mt-[clamp(0px,3.6vw,69px)] h-auto w-[min(1434px,calc(100%-32px))]"
      />
      */}

      {/* Retailer Logo Marquee */}
      <div
        className="relative mt-[clamp(40px,4.1667vw,80px)] overflow-x-clip"
        // Logos keep moving on click and hover (client request); only the hidden keyboard button pauses them
        // // Tapping or clicking the logos stops them for good
        // onPointerDown={() => {
        //   if (!marqueeTween.current) return;
        //   marqueeTween.current.pause();
        //   setMarqueePaused(true);
        // }}
      >
        {/* Pause / play for the moving logos: hidden until reached with Tab (WCAG 2.2.2).
            Only rendered while they move; "reduce motion" keeps them still. */}
        {hasMarquee && (
          <MotionToggle
            paused={marqueePaused}
            onToggle={() => {
              const tween = marqueeTween.current;
              if (!tween) return;
              tween.paused(!tween.paused());
              setMarqueePaused(tween.paused());
            }}
            label="retailer logos"
          />
        )}

        <ul
          data-reach-marquee
          className="flex w-max items-center will-change-transform"
        >
          {TRACK.map((r, i) => {
            // const isCopy = i >= HALF.length;
            // HALF already lists every retailer twice, so only the first set is read out
            const isCopy = i >= retailers.length;

            return (
              <li
                key={`${r.name}-${i}`}
                aria-hidden={isCopy || undefined}
                className="flex shrink-0 items-center justify-center px-[clamp(20px,1.6667vw,32px)]"
                style={{
                  width: LOGO_SLOT_WIDTH,
                  height: LOGO_SLOT_HEIGHT,
                }}
              >
                <div
                  className="flex w-full items-center justify-center"
                  style={{ height: LOGO_HEIGHT }}
                >
                  <Image
                    src={r.src}
                    alt={isCopy ? "" : r.name}
                    width={Math.round(r.width)}
                    height={Math.round(r.height)}
                    className="h-full w-full object-contain brightness-0 invert"
                    sizes="220px"
                  />
                </div>
              </li>
            );
          })}
        </ul>

        {/* Left Fade */}
        <Image
          src={img("logos-fade-left.svg")}
          alt=""
          aria-hidden
          width={418}
          height={418}
          className="pointer-events-none absolute top-[clamp(-117px,-6.0938vw,-85px)] left-[clamp(-178px,-9.2709vw,-130px)] size-[clamp(304px,21.7709vw,418px)] max-w-none"
        />

        {/* Right Fade */}
        <Image
          src={img("logos-fade-right.svg")}
          alt=""
          aria-hidden
          width={418}
          height={418}
          className="pointer-events-none absolute top-[clamp(-117px,-6.0938vw,-85px)] right-[clamp(-177px,-9.2188vw,-129px)] size-[clamp(304px,21.7709vw,418px)] max-w-none"
        />
      </div>

      {/* Visible pause button replaced by the hidden MotionToggle above the logos (kept the design clean) */}
      {/* Pause / play for the moving logos (only shown while they move; "reduce motion" keeps them still) */}
      {/* {hasMarquee && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => {
              const tween = marqueeTween.current;
              if (!tween) return;
              tween.paused(!tween.paused());
              setMarqueePaused(tween.paused());
            }}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/25 px-4 text-[13px] text-white/80 transition-all hover:border-white/60 hover:text-white"
          >
            <span aria-hidden className="text-[10px] leading-none">
              {marqueePaused ? "▶" : "❚❚"}
            </span>
            {marqueePaused ? "Play retailer logos" : "Pause retailer logos"}
          </button>
        </div>
      )} */}

      {/* CTA */}
      <div className="mt-[clamp(40px,3.9063vw,75px)] flex justify-center">
        <PillLink href="#contact" tone="light">
          Discuss Your Requirement
        </PillLink>
      </div>
    </section>
  );
}
