
"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import Image from "next/image";
import type { Testimonial } from "@/data/content";
import { Lines } from "@/components/ui/Lines";
import { img } from "@/lib/design";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { SliderArrow } from "@/components/ui/SliderArrow";

const CORNERS = [
  "-top-[3px] -left-[3px]",
  "-top-[3px] -right-[3px]",
  "-bottom-[3px] -left-[3px]",
  "-bottom-[3px] -right-[3px]",
];

// const AUTOPLAY_DELAY = 3000;
const AUTOPLAY_DELAY = 6000;
/** Dots shown at once on phones (below sm). */
const DOT_WINDOW = 5;

/** Text-only review card: the review itself is the focus, no product imagery. */
function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure className="w-full max-w-[640px]" style={{ rotate: `${t.tilt}deg` }}>
      <div className="relative isolate h-full">
        {/* Mint corner accents peeking out from behind the card */}
        {CORNERS.map((pos) => (
          <span
            key={pos}
            aria-hidden
            className={`absolute -z-10 size-[clamp(40px,5vw,72px)] bg-mint ${pos}`}
          />
        ))}

        <div className="h-full bg-sage p-[clamp(16px,2.6vw,40px)]">
          <figcaption className="flex h-full flex-col rounded-[27px] bg-white p-[clamp(24px,2.6vw,40px)] text-forest shadow-xl">
            <span
              aria-hidden
              className="block h-[0.5em] font-valturin text-[clamp(72px,6vw,104px)] leading-[0.9] text-sage-ink select-none"
            >
              &ldquo;
            </span>

            <blockquote className="mt-4">
              <p className="text-[clamp(20px,1.6vw,28px)] font-semibold leading-[1.25] tracking-[-0.02em]">
                &ldquo;{t.quote}&rdquo;
              </p>
              <p className="mt-3 text-[clamp(16px,1.05vw,19px)] font-light leading-[1.5] text-forest/80">
                {t.body}
              </p>
            </blockquote>

            {/* Was: mt-auto flex items-end justify-between gap-4 border-t border-forest/10 pt-4 (one row at every width).
                768px and below the name/purchase details and the rating stack, left-aligned. */}
            <div className="mt-auto flex items-end justify-between gap-4 border-t border-forest/10 pt-4 max-[768.98px]:flex-col max-[768.98px]:items-start max-[768.98px]:justify-start">
              <div className="flex flex-col text-left">
                {t.author && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[clamp(16px,1.0417vw,20px)] font-semibold leading-tight">{t.author}</span>
                    {t.badge && (
                      <span className="rounded-full bg-forest/5 px-1.5 py-0.5 text-[14px] font-medium text-forest/85">
                        {t.badge}
                      </span>
                    )}
                  </div>
                )}
                {/* Was: one span — {t.source || "Walmart Verified Buyer"}{t.date ? ` • ${t.date}` : ""}
                <span className="mt-1 text-[13px] font-light leading-tight text-forest/85">
                  {t.source || "Walmart Verified Buyer"}
                  {t.date ? ` • ${t.date}` : ""}
                </span> */}
                {/* Source and date in separate tags: one row above 1024px, stacked (bullet hidden) at 1024px and below. */}
                <span className="mt-1 flex flex-wrap items-center gap-x-1 text-[13px] font-light leading-tight text-forest/85 max-[1024.98px]:flex-col max-[1024.98px]:items-start max-[1024.98px]:gap-y-0.5">
                  <span>{t.source || "Walmart Verified Buyer"}</span>
                  {t.date && (
                    <>
                      <span aria-hidden className="max-[1024.98px]:hidden">•</span>
                      <span>{t.date}</span>
                    </>
                  )}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <span className="mr-1.5 text-[15px] font-medium leading-none">{t.rating}</span>
                {Array.from({ length: 5 }).map((_, i) => {
                  const isPartial = i === 4 && parseFloat(t.rating) < 5;
                  return (
                    <Image
                      key={i}
                      src={img(isPartial ? "star-partial.svg" : "star.svg")}
                      alt=""
                      width={16}
                      height={15}
                      className="size-4"
                    />
                  );
                })}
                <span className="sr-only">{t.rating} out of 5 stars</span>
              </div>
            </div>
          </figcaption>
        </div>
      </div>
    </figure>
  );
}

/** How many cards are visible at once at the widest breakpoint (clones needed for the loop). */
const MAX_VISIBLE = 2;
/** Slide duration (ms) for one card step. */
const SLIDE_MS = 700;
/** Finger travel (px) before a touch counts as a horizontal drag, and before letting go changes the review. */
const DRAG_START = 8;
const SWIPE_DISTANCE = 50;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function Testimonials({ testimonials, heading }: { testimonials: Testimonial[]; heading: string }) {
  const total = testimonials.length;
  // Track = all reviews + the first few again, so the strip can run past the end and loop back.
  const track = [...testimonials, ...testimonials.slice(0, MAX_VISIBLE)];

  const [index, setIndex] = useState(0); // first visible card
  const [animate, setAnimate] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  // Swipe: how far the strip is dragged (px), null when no drag is under way
  const [drag, setDrag] = useState<number | null>(null);
  const touch = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null);
  // Visitor's own play/pause choice (WCAG 2.2.2); until they choose, autoplay is off for "reduce motion".
  const [stopped, setStopped] = useState<boolean | null>(null);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const autoplayOff = stopped ?? reduceMotion;

  const next = () => {
    setAnimate(true);
    setIndex((i) => Math.min(i + 1, total));
  };

  const previous = () => {
    if (index === 0) {
      // Jump (without animating) to the matching clone at the end, then slide back one.
      setAnimate(false);
      setIndex(total);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimate(true);
          setIndex(total - 1);
        }),
      );
      return;
    }
    setAnimate(true);
    setIndex((i) => i - 1);
  };

  const goTo = (i: number) => {
    setAnimate(true);
    setIndex(i);
  };

  // Swipe (touch and pen; a mouse keeps text selection). The strip follows the finger, then settles on the
  // next or previous review. Vertical swipes still scroll the page (touch-pan-y → pointercancel).
  const onSwipeStart = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || !e.isPrimary || total <= 1) return;
    touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
  };

  const onSwipeMove = (e: PointerEvent<HTMLElement>) => {
    const start = touch.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    if (!start.dragging) {
      if (Math.abs(dx) < DRAG_START || Math.abs(dx) <= Math.abs(e.clientY - start.y)) return;
      start.dragging = true;
    }
    // At either end, swap to the identical card at the other end so there is always one to drag in
    setIndex((i) => (dx > 0 && i === 0 ? total : dx < 0 && i === total ? 0 : i));
    // One card at most per swipe
    const card = e.currentTarget.querySelector("li")?.offsetWidth ?? 0;
    setDrag(Math.max(-card, Math.min(card, dx)));
  };

  const onSwipeEnd = (e: PointerEvent) => {
    const start = touch.current;
    if (!start || start.id !== e.pointerId) return;
    touch.current = null;
    if (!start.dragging) return;
    setDrag(null);
    setAnimate(true);
    const dx = e.clientX - start.x;
    if (e.type === "pointercancel" || Math.abs(dx) < SWIPE_DISTANCE) return; // slides back
    setIndex((i) => (dx < 0 ? (i % total) + 1 : (i || total) - 1));
  };

  // After sliding onto the clones, snap back to the matching real card invisibly once the
  // slide has finished. Time-based rather than `transitionend`, which may not fire when the
  // tab is in the background.
  useEffect(() => {
    if (index < total || drag !== null) return;
    const id = setTimeout(() => {
      setAnimate(false);
      setIndex((i) => i - total);
    }, SLIDE_MS);
    return () => clearTimeout(id);
  }, [index, total, drag]);

  // Autoplay: one card per tick
  useEffect(() => {
    if (isPaused || autoplayOff || total <= 1) return;
    const id = setInterval(next, AUTOPLAY_DELAY);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused, autoplayOff, total, index]);

  const active = index % total;
  // First dot of the phone dot window, kept so the active dot sits in the middle where possible
  const dotWindowStart = Math.min(Math.max(active - Math.floor(DOT_WINDOW / 2), 0), Math.max(total - DOT_WINDOW, 0));

  return (
    <section
      className="relative isolate px-4 pt-[clamp(120px,13.073vw,251px)]"
      id="testimonials"
      // Was: onMouseEnter={() => setIsPaused(true)} / onMouseLeave={() => setIsPaused(false)}
      // Mouse only: on touch, a tap fires mouseenter with no mouseleave, which left autoplay paused for good
      onPointerEnter={(e) => e.pointerType === "mouse" && setIsPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-x-clip"
      >
        <Image
          src={img("testimonials-glow-right.svg")}
          alt=""
          width={1923}
          height={1774}
          // Was: "absolute top-[-662px] right-[-751px] h-[1774px] w-[1923px] max-w-none"
          className="absolute top-[clamp(-662px,-34.4792vw,-331px)] right-[clamp(-751px,-39.1146vw,-375.5px)] h-[clamp(887px,92.3959vw,1774px)] w-[clamp(961.5px,100.156vw,1923px)] max-w-none"
        />

        <Image
          src={img("testimonials-glow-left.svg")}
          alt=""
          width={1795}
          height={1362}
          // Was: "absolute top-[361px] left-[-709px] h-[1362px] w-[1795px] max-w-none"
          className="absolute top-[clamp(180.5px,18.8021vw,361px)] left-[clamp(-709px,-36.9271vw,-354.5px)] h-[clamp(681px,70.9375vw,1362px)] w-[clamp(897.5px,93.4896vw,1795px)] max-w-none"
        />
      </div>

      {/* Was: lg:max-xl:max-w-[80%] (1024–1279 only). Now 80% wide everywhere below xl, on every page that uses this section */}
      <h2 className="mx-auto max-w-[1148px] max-xl:max-w-[80%] text-center font-valturin text-display leading-[0.98] text-white uppercase">
        <Lines text={heading} />
      </h2>

      {/* Slider viewport: 1 card visible on small screens, 2 from lg (--v). The padding
          keeps the tilted cards' corners from being clipped. */}
      {/* Tapping, clicking or swiping the reviews or their arrows/dots stops autoplay for good */}
      <div onPointerDown={() => setStopped(true)}>
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer reviews"
          // className="mx-auto mt-[70px] max-w-[1400px] overflow-hidden py-8 [--v:1] lg:[--v:2]"
          className="relative mx-auto mt-[clamp(40px,3.6459vw,70px)] max-w-[1400px] touch-pan-y touch-pinch-zoom overflow-hidden py-8 [--v:1] lg:[--v:2]"
          onPointerDown={onSwipeStart}
          onPointerMove={onSwipeMove}
          onPointerUp={onSwipeEnd}
          onPointerCancel={onSwipeEnd}
        >
          {/* Pause / play: hidden until reached with Tab, always found by screen readers (WCAG 2.2.2) */}
          <MotionToggle
            paused={autoplayOff}
            onToggle={() => setStopped(!autoplayOff)}
            label="automatic review rotation"
          />
          <ul
            aria-live={autoplayOff ? "polite" : "off"}
            className="flex items-stretch motion-reduce:transition-none"
            style={{
              transform: `translateX(calc(${-index} * 100% / var(--v) + ${drag ?? 0}px))`,
              transition: animate && drag === null ? `transform ${SLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)` : "none",
            }}
          >
            {track.map((t, i) => (
              <li
                key={i}
                aria-hidden={i >= total || undefined}
                aria-roledescription="slide"
                aria-label={i < total ? `Review ${i + 1} of ${total}` : undefined}
                className="flex shrink-0 grow-0 basis-[calc(100%/var(--v))] justify-center px-4 lg:px-[clamp(16px,1.5625vw,30px)]"
              >
                <TestimonialCard t={t} />
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Carousel Controls */}
        <div className="mx-auto mt-[clamp(24px,2.0834vw,40px)] flex items-center justify-center gap-[clamp(14px,1.0417vw,20px)]">
          <button
            type="button"
            onClick={previous}
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white/80 transition-all hover:border-white/60 hover:text-white"
            aria-label="Previous review"
          >
            {/* <span className="inline-block rotate-180 font-mono text-[20px] leading-none">
              →
            </span> */}
            <SliderArrow direction="prev" />
          </button>

          {/* Visible pause button replaced by the hidden MotionToggle in the slider (kept the design clean) */}
          {/* <button
          type="button"
          onClick={() => setStopped(!autoplayOff)}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white/80 transition-all hover:border-white/60 hover:text-white"
          aria-label={autoplayOff ? "Play automatic review rotation" : "Pause automatic review rotation"}
        >
          <span aria-hidden className="text-[11px] leading-none">
            {autoplayOff ? "▶" : "❚❚"}
          </span>
        </button> */}

          {/* Phones: 16 dots (24px tap areas) plus the arrows don't fit one row, so only a 5-dot window that follows the
            active review is shown below sm (max-sm:hidden on the rest); every dot shows from sm up. */}
          <div className="flex flex-wrap items-center justify-center">
            {testimonials.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to review ${i + 1}`}
                aria-current={active === i ? "true" : undefined}
                className={`group flex h-6 min-w-6 cursor-pointer items-center justify-center ${i < dotWindowStart || i >= dotWindowStart + DOT_WINDOW ? "max-sm:hidden" : ""
                  }`}
              >
                {/* 24px hit area (WCAG 2.5.8) around the visual dot */}
                <span
                  aria-hidden
                  className={`block rounded-full transition-all duration-300 ${active === i
                      ? "h-2.5 w-7 bg-mint shadow-[0_0_8px_rgba(194,255,214,0.6)] forced-colors:bg-[Highlight]"
                      : "h-2.5 w-2.5 bg-[#C2FFD6]/40 group-hover:bg-[#C2FFD6]/70 forced-colors:bg-[CanvasText]"
                    }`}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={next}
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white/80 transition-all hover:border-white/60 hover:text-white"
            aria-label="Next review"
          >
            {/* <span className="inline-block font-mono text-[20px] leading-none">
              →
            </span> */}
            <SliderArrow direction="next" />
          </button>
        </div>
      </div>
    </section>
  );
}
