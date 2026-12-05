import Image from "next/image";
import type { CSSProperties } from "react";
import { PillLink } from "@/components/ui/PillLink";
import type { Brand, CardLayer } from "@/data/content";
import { cq, pct } from "@/lib/design";

/** Figma card size; everything inside scales from it via container query units. */
const W = 1023;
const H = 558;
const u = (px: number) => cq(px, W);

// Was: function PhotoLayer({ layer, sizes }: { layer: CardLayer; sizes: string }) {
function PhotoLayer({ layer, sizes, eager = false }: { layer: CardLayer; sizes: string; eager?: boolean }) {
  const transforms = [
    layer.rotate ? `rotate(${layer.rotate}deg)` : "",
    layer.flipX ? "scaleX(-1)" : "",
  ].join(" ");

  return (
    <div
      aria-hidden
      className="absolute"
      style={{
        left: pct(layer.left, W),
        top: pct(layer.top, H),
        width: pct(layer.width, W),
        height: pct(layer.height, H),
        transform: transforms.trim() || undefined,
      }}
    >
      {/* Was: <Image src={layer.src} alt="" fill sizes={sizes} className="object-cover" /> (always lazy) */}
      <Image src={layer.src} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" />
    </div>
  );
}

type BrandCardProps = {
  brand: Brand;
  className?: string;
  style?: CSSProperties;
  /** Load the photos straight away (the first card on /brands is in the first screen on phones and is its LCP). */
  eager?: boolean;
};

// Was: export function BrandCard({ brand, className = "", style }: BrandCardProps) {
export function BrandCard({ brand, className = "", style, eager = false }: BrandCardProps) {
  return (
    <article
      className={`@container relative flex aspect-[4/5] flex-col overflow-hidden rounded-[20px] border border-white md:aspect-[1023/558] ${className}`}
      style={{ boxShadow: brand.shadow, ...style }}
    >
      {brand.layers.map((layer, i) => (
        <PhotoLayer key={i} layer={layer} sizes="(min-width: 1100px) 1170px, 110vw" eager={eager} />
      ))}

      <div
        className="relative flex flex-1 flex-col items-start justify-start text-forest"
        style={{
          paddingLeft: `max(20px, ${u(53)})`,
          paddingTop: `max(20px, ${u(45)})`,
          paddingBottom: `max(20px, ${u(104.5)})`,
        }}
      >
  
        {/* Was: className="leading-[1.35]". QA 1024 / mobile: on a small card the story sat on top of the product photo and
            couldn't be read. It now shows only when the card is at least 600px wide; the same story is in the text
            next to the card on the Brands page, so nothing is lost. */}
        <p
          className="leading-[1.35] @max-[37.5rem]:hidden"
          style={{
            marginTop: `max(10px, ${u(20)})`,
            fontSize: `max(13px, ${u(18)})`,
            width: `max(${u(brand.descriptionWidth)}, min(78%, 240px))`,
          }}
        >
          {brand.description}
        </p>
      </div>
    </article>
  );
}
