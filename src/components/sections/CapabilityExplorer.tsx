
"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
export type CapabilityItem = { title: string; body: string; points: string[]; image?: string };
import { img } from "@/lib/design";
import { MotionToggle, useReducedMotion } from "@/components/ui/MotionToggle";
import { SlideNav } from "@/components/ui/SlideNav";

/** Built-in photos for slides that have none of their own (CMS → Shared sections → Capabilities). */
const PHOTOS = [
  "category-hair-care.jpg",
  "capabilities-formulation.jpg",
  "brand-natural-wunderz.jpg",
  "category-skin-care.jpg",
  "portfolio-featured.jpg",
  "category-body-bath.jpg",
  "brand-gentlemen-supply.jpg",
];


export function CapabilityExplorer({ items: capabilityDetails }: { items: CapabilityItem[] }) {
  const photos = capabilityDetails.map((c, i) => c.image || img(PHOTOS[i % PHOTOS.length]));
  const totalSlides = capabilityDetails.length;

  // Start in the middle set
  const [virtualIndex, setVirtualIndex] = useState(totalSlides + 1);
  const [isPaused, setIsPaused] = useState(false);
  // Autoplay stops for good once the visitor taps, clicks or swipes the slider, or uses the
  // keyboard pause button. Until they choose, it is off for "reduce motion" (WCAG 2.2.2).
  const [stopped, setStopped] = useState<boolean | null>(null);
  const reduceMotion = useReducedMotion();
  const autoplayOff = stopped ?? reduceMotion;
  const [animating, setAnimating] = useState(false);

  const activeIndex = virtualIndex % totalSlides;

  const containerRef = useRef<HTMLDivElement>(null);
  // Phones: horizontal swipe on the photo/text changes slide (start x of the current touch)
  const touchX = useRef<number | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const animationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recenterTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipCenter = useRef(false);

  // Change slide
  const changeSlide = (index: number) => {
    const newIndex = totalSlides + index;

    if (index === activeIndex || animating) return;

    if (animationTimeout.current) {
      clearTimeout(animationTimeout.current);
    }

    if (recenterTimeout.current) {
      clearTimeout(recenterTimeout.current);
    }

    setAnimating(true);

    animationTimeout.current = setTimeout(() => {
      setVirtualIndex(newIndex);
      setAnimating(false);
    }, 250);
  };

  // Autoplay
  useEffect(() => {
    // if (isPaused) return;
    if (isPaused || autoplayOff) return;

    // Was (the cleanup cancelled animationTimeout even when it was changeSlide's timer, e.g. a tap that also stopped
    // autoplay, leaving `animating` stuck true so the slider froze):
    // const timer = setTimeout(() => {
    //   setAnimating(true);

    //   animationTimeout.current = setTimeout(() => {
    //     setVirtualIndex((prev) => prev + 1);
    //     setAnimating(false);
    //   }, 250);
    // // }, 1500);
    // }, 6000);

    // return () => {
    //   clearTimeout(timer);

    //   if (animationTimeout.current) {
    //     clearTimeout(animationTimeout.current);
    //   }
    // };
    // Now the cleanup only cancels this effect's own timers, and ends its own half-finished step cleanly.
    let step: ReturnType<typeof setTimeout> | null = null;
    const timer = setTimeout(() => {
      setAnimating(true);

      step = setTimeout(() => {
        step = null;
        setVirtualIndex((prev) => prev + 1);
        setAnimating(false);
      }, 250);
      animationTimeout.current = step;
    // }, 1500);
    }, 6000);

    return () => {
      clearTimeout(timer);

      if (step) {
        clearTimeout(step);
        setAnimating(false);
      }
    };
  // }, [isPaused, virtualIndex]);
  }, [isPaused, autoplayOff, virtualIndex]);

  // Dynamic side padding
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updatePadding = () => {
      const padding = container.clientWidth / 2;

      container.style.paddingLeft = `${padding}px`;
      container.style.paddingRight = `${padding}px`;
    };

    updatePadding();

    const observer = new ResizeObserver(updatePadding);
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  // Center active tab
  useEffect(() => {
    if (skipCenter.current) {
      skipCenter.current = false;
      return;
    }

    const container = containerRef.current;
    const button = buttonRefs.current[virtualIndex];

    if (!container || !button) return;

    const containerRect = container.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();

    const buttonCenter =
      buttonRect.left -
      containerRect.left +
      container.scrollLeft +
      buttonRect.width / 2;

    const targetScroll = buttonCenter - container.clientWidth / 2;

    container.scrollTo({
      left: Math.max(
        0,
        Math.min(
          targetScroll,
          container.scrollWidth - container.clientWidth
        )
      ),
      behavior: "smooth",
    });

    // Recenter silently after reaching the third set
    if (virtualIndex >= totalSlides * 2) {
      recenterTimeout.current = setTimeout(() => {
        const middleButton = buttonRefs.current[totalSlides + activeIndex];
        const currentButton = buttonRefs.current[virtualIndex];

        if (!container || !middleButton || !currentButton) return;

        const offsetDifference =
          middleButton.offsetLeft - currentButton.offsetLeft;

        // Move to the identical tab in the middle set without animation
        container.style.scrollBehavior = "auto";
        container.scrollLeft += offsetDifference;

        skipCenter.current = true;
        setVirtualIndex(totalSlides + activeIndex);

        requestAnimationFrame(() => {
          if (container) {
            container.style.scrollBehavior = "";
          }
        });
      }, 700);
    }

    return () => {
      if (recenterTimeout.current) {
        clearTimeout(recenterTimeout.current);
      }
    };
  }, [virtualIndex, totalSlides, activeIndex]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (animationTimeout.current) {
        clearTimeout(animationTimeout.current);
      }

      if (recenterTimeout.current) {
        clearTimeout(recenterTimeout.current);
      }
    };
  }, []);

  return (
    <section className="relative overflow-x-clip pt-[clamp(80px,8.4896vw,163px)]">
      <h2 id="capabilities-heading" className="mx-auto max-w-[1651px] px-4 text-center font-valturin text-display leading-[0.98] text-white uppercase">
        Capabilities Behind the Brands.
      </h2>

      {/* <div
        className="mx-auto mt-[77px] grid max-w-[1920px] grid-cols-1 gap-y-16 px-4 lg:grid-cols-[minmax(0,773px)_minmax(0,1fr)] lg:gap-x-[93px] lg:pr-[149px] lg:pl-[185px]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      > */}
       <div
        // Was: mt-[77px] gap-y-16 px-4 lg:gap-x-[93px] lg:pr-[149px] lg:pl-[185px]
        // Was: lg:grid-cols-[minmax(0,650px)_minmax(0,1fr)]: a fixed 650px photo left the text ~146px wide at 1024.
        // 650fr/843fr is exactly 650px + 843px at 1920 and keeps that proportion below it.
        className="relative mx-auto mt-[clamp(40px,4.0105vw,77px)] grid max-w-[1920px] grid-cols-1 gap-y-[clamp(40px,3.3334vw,64px)] px-4 lg:grid-cols-[minmax(0,650fr)_minmax(0,843fr)] lg:gap-x-[clamp(40px,4.8438vw,93px)] lg:pr-[clamp(64px,7.7605vw,149px)] lg:pl-[clamp(64px,9.6355vw,185px)]"
        // Was: onMouseEnter={() => setIsPaused(true)} / onMouseLeave={() => setIsPaused(false)}
        // Mouse only: on touch, a tap fires mouseenter with no mouseleave, which left autoplay paused for good
        onPointerEnter={(e) => e.pointerType === "mouse" && setIsPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setIsPaused(false)}
        onPointerDown={() => setStopped(true)}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) < 50 || window.matchMedia("(min-width: 640px)").matches) return;
          changeSlide((activeIndex + (dx < 0 ? 1 : -1) + totalSlides) % totalSlides);
        }}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsPaused(false);
          }
        }}
      >
        <MotionToggle
          paused={autoplayOff}
          onToggle={() => setStopped(!autoplayOff)}
          label="capability slider"
        />

        {/* Image */}
        {/* Was: <div className="relative flex">, then max-w-[560px]. Below lg the photo is centred and capped at 420px wide
            and 42vh tall (773:736), so it never fills a short laptop screen; the leaf is sized from this wrapper too.
            80% (not 100%) leaves room on phones for the leaf that overhangs the photo's right edge. */}
        <div className="relative mx-auto flex w-full max-w-[min(80%,420px,calc(42vh*773/736))] lg:max-w-none">
          <div
            // Was: className="relative aspect-[773/736] overflow-hidden": with no width, below lg the photo was 0px wide (and so 0px tall)
            // Was: className="relative aspect-[773/736] overflow-hidden max-lg:w-full h-auto max-[1024px]:h-[30vh]"
            // (a fixed height overrode the 773:736 shape, stretching the masked photo into a strip; its height is now
            // limited through the wrapper's width instead)
            className="relative aspect-[773/736] overflow-hidden max-lg:w-full"
            style={{
              maskImage: `url(${img("capabilities-mask.svg")})`,
              maskSize: "100% 100%",
              maskRepeat: "no-repeat",
            }}
          >
            {photos.map((photo, i) => (
              <Image
                key={`${photo}-${i}`}
                src={photo}
                alt={capabilityDetails[i]?.title || ""}
                fill
                sizes="(min-width: 1024px) 800px, 100vw"
                className={`object-cover transition-opacity duration-700 ease-in-out ${
                  i === activeIndex
                    ? "opacity-100"
                    : "pointer-events-none opacity-0"
                }`}
              />
            ))}
          </div>

          <Image
            src={img("capabilities-leaves.svg")}
            alt=""
            aria-hidden
            width={500}
            height={259}
            // Below lg: smaller, tucked on the photo's bottom-right corner so it doesn't cover the title
            className="pointer-events-none absolute top-[90%] left-[88.75%] z-10 h-auto w-[64.7%] max-w-none -translate-1/2 rotate-[-11.57deg] max-lg:top-[88%] max-lg:left-[94%] max-lg:w-[38%]"
          />
        </div>

        {/* Right Content */}
        <div className="w-full max-w-[720px] max-lg:mx-auto">
          {/* Every capability's text sits in the same grid cell, so this block always takes
              the height of the longest one and the section never grows or shrinks between slides. */}
          <div className="grid">
            {capabilityDetails.map((item, i) => {
              const isActive = i === activeIndex;
              return (
                <div
                  key={item.title}
                  aria-hidden={!isActive}
                  className={`transition-all duration-300 ease-out [grid-area:1/1] ${
                    !isActive
                      ? "invisible opacity-0"
                      : animating
                        ? "translate-y-1 opacity-0"
                        : "translate-y-0 opacity-100"
                  }`}
                >
                  <h3 className="max-w-[409px] font-valturin text-title text-white capitalize max-lg:mx-auto max-lg:text-center lg:ml-[clamp(32px,3.6459vw,70px)]">
                    {item.title}
                  </h3>

                  <div className="relative mt-[clamp(32px,3.125vw,60px)]">
                    <div
                      aria-hidden
                      className="absolute top-[18px] left-0 hidden h-[2px] w-[31%] bg-linear-to-r from-forest to-white lg:block"
                    />

                    {/* Below lg: centred under the title instead of the desktop right-aligned 70% column */}
                    <p className="ml-auto max-w-[70%] text-right text-body-lg text-white max-lg:mx-auto max-lg:max-w-[600px] max-lg:text-center">
                      {item.body}
                    </p>
                    <ul className="mt-[clamp(22px,2.0834vw,40px)] flex flex-wrap gap-3 max-lg:justify-center lg:justify-end">
            {item.points.map((p) => (
              <li key={p} className="rounded-[30px] border border-sage-line px-[clamp(16px,1.0417vw,20px)] py-3 text-[15px] text-white">
                {p}
              </li>
            ))}
          </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Phones: arrows + dots instead of the tab strip below (one tab name barely fits, so it didn't read as a slider) */}
          <SlideNav
            count={totalSlides}
            active={activeIndex}
            onSelect={(i) => {
              setStopped(true);
              changeSlide(i);
            }}
            itemLabel="capability"
            className="mt-[clamp(28px,3vw,40px)] sm:hidden"
          />

          {/* Infinite Capability Tabs (hidden on phones: max-sm:hidden) */}
          <div
            ref={containerRef}
            className="max-sm:hidden mt-[clamp(32px,3.3334vw,64px)] overflow-x-auto py-2 font-gotham text-[clamp(18px,1.4584vw,28px)] leading-[0.98] tracking-[-0.02em] text-stone capitalize no-scrollbar scroll-smooth lg:mt-[clamp(32px,2.6042vw,50px)] lg:-ml-[clamp(64px,6.6667vw,128px)]"
          >
            <div className="inline-flex w-max items-center">
              {Array.from({ length: totalSlides * 3 }, (_, index) => {
                const itemIndex = index % totalSlides;
                const item = capabilityDetails[itemIndex];

                return (
                  <Fragment key={index}>
                    {index > 0 && (
                      <span className="select-none whitespace-pre text-stone">
                        {"      ·      "}
                      </span>
                    )}

                    <button
                      ref={(el) => {
                        buttonRefs.current[index] = el;
                      }}
                      type="button"
                      onClick={() => changeSlide(itemIndex)}
                      className={`shrink-0 cursor-pointer outline-none transition-colors duration-300 ${
                        itemIndex === activeIndex
                          ? "font-medium text-mist"
                          : "text-stone hover:text-white/80"
                      }`}
                      aria-label={`Select ${item.title}`}
                      aria-pressed={itemIndex === activeIndex}
                    >
                      {item.title}
                    </button>
                  </Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
