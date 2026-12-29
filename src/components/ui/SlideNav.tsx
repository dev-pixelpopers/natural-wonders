import { SliderArrow } from "@/components/ui/SliderArrow";

/**
 * Phone slider controls: previous / next arrows and one dot per slide, styled like the Testimonials controls.
 * Used under the Capabilities sliders below sm, where the scrolling tab strip doesn't read as a slider
 * (only one tab name fits, and the active one is easily off-screen).
 */
export function SlideNav({
  count,
  active,
  onSelect,
  itemLabel,
  className = "",
}: {
  count: number;
  active: number;
  onSelect: (index: number) => void;
  /** Accessible name for one slide, e.g. "capability". */
  itemLabel: string;
  className?: string;
}) {
  const arrow =
    "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white/80 transition-all hover:border-white/60 hover:text-white";

  return (
    <div className={`flex items-center justify-center gap-[14px] ${className}`}>
      <button type="button" onClick={() => onSelect((active - 1 + count) % count)} className={arrow} aria-label={`Previous ${itemLabel}`}>
        {/* <span aria-hidden className="inline-block rotate-180 font-mono text-[20px] leading-none">
          →
        </span> */}
        <SliderArrow direction="prev" />
      </button>

      <div className="flex items-center">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Go to ${itemLabel} ${i + 1} of ${count}`}
            aria-current={active === i ? "true" : undefined}
            className="group flex h-6 min-w-6 cursor-pointer items-center justify-center"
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

      <button type="button" onClick={() => onSelect((active + 1) % count)} className={arrow} aria-label={`Next ${itemLabel}`}>
        {/* <span aria-hidden className="font-mono text-[20px] leading-none">
          →
        </span> */}
        <SliderArrow direction="next" />
      </button>
    </div>
  );
}
