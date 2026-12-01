"use client";
import Image from "next/image";
// Header now rendered once in the root layout (outside <main>):
// import { SiteHeader } from "@/components/layout/SiteHeader";
import { usePreloaderComplete } from "@/components/preloader/PreloaderGate";
import { img } from "@/lib/design";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

// Hidden per client feedback; uncomment this, its usage below and the
// ".hero-button" tween to bring the "Explore Our Brands" badge back.
// function ExploreBrandsBadge({ className = "" }: { className?: string }) {
//   return (
//     <a
//       href="/brands"
//       className={`relative flex size-[210px] shrink-0 flex-col items-center justify-center text-center ${className}`}
//     >
//       <div className="pointer-events-none absolute inset-0 animate-[spin_25s_linear_infinite]">
//         <Image src={img("circle-dashed-lg.png")} alt="" fill sizes="210px" className="object-contain" />
//       </div>
//       <Image
//         src={img("arrow-diagonal.svg")}
//         alt=""
//         width={41}
//         height={41}
//         className="relative ml-[12px] size-[41px] -rotate-45"
//         style={{ objectFit: "contain" }}
//       />
//       <span className="relative mt-[17px] w-[135px] text-[21px] leading-[1.21] text-cream">
//         Explore Our Brands
//       </span>
//     </a>
//   );
// }

export default function Hero() {
  const HeroRef = useRef<HTMLElement>(null);

  // Wait for the preloader's curtain to lift so the entrance is actually seen
  const revealed = usePreloaderComplete();

  useGSAP(
    () => {
      if (!revealed) return;
      // "Reduce motion": show the title and intro straight away instead of wiping them in
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = reduceMotion ? 0 : 1;
      const tl = gsap.timeline();
      // tl.to("h1", { clipPath: "inset(0% 0% 0% 0%)", duration: 1 });
      // tl.to(".hero-desc", { opacity: 1, duration: 1 });
      tl.to("h1", { clipPath: "inset(0% 0% 0% 0%)", duration });
      tl.to(".hero-desc", { opacity: 1, duration });
      // tl.to(".hero-button", { y: 0, opacity: 1, duration: 1 });
    },
    { scope: HeroRef, dependencies: [revealed] },
  );
  return (
    // flow-root: stops the title's top margin collapsing through the section now the header isn't inside it
    <section ref={HeroRef} className="relative isolate flow-root">
      {/* Decorative light glows and leaf watermark */}
      {/* Starts one header-height above the section so the glows sit where they did when the header was inside it */}
      {/* <div aria-hidden className="pointer-events-none absolute inset-0 -z-10"> */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[calc(-1*var(--site-header-h))] bottom-0 -z-10">
        <Image
          src={img("hero-glow-right.svg")}
          alt=""
          width={1808}
          height={1680}
          priority
          className="absolute top-[-550px] right-[-478px] h-[1680px] w-[1808px] max-w-none"
        />
        <Image
          src={img("hero-glow-left.svg")}
          alt=""
          width={1698}
          height={1325}
          className="absolute top-[330px] left-[-664px] h-[1325px] w-[1698px] max-w-none"
        />
        <Image
          src={img("hero-leaves.svg")}
          alt=""
          width={1578}
          height={813}
          className="absolute top-[380px] left-1/2 h-[813px] w-[1578px] max-w-none -translate-x-1/2"
        />
      </div>

      {/* <SiteHeader /> */}

      <h1 className="mx-auto mt-10 max-w-[1726px] px-4 text-center font-valturin text-hero text-cream uppercase"
        style={{
          clipPath: "inset(0% 0% 100% 0%)"
        }}>
        Powering the Next Generation of Beauty.
      </h1>

      <div className="relative mx-auto mt-[10px] flex flex-col items-center gap-10 px-4 pb-24 xl:block xl:pb-[96px]">
        <p className="hero-desc mx-auto max-w-[945px] text-center text-lead text-cream opacity-0">
          Natural Wunderz is a Southern California beauty and personal care company with a family of brands sold at retailers nationwide. As a brand builder and manufacturer, we bring thoughtful formulas, carefully chosen ingredients and distinctive packaging to market.
        </p>
        {/* <ExploreBrandsBadge className="hero-button xl:absolute xl:top-[8px] xl:right-[100px] translate-y-[120%] opacity-0" /> */}
      </div>
    </section>
  );
}
