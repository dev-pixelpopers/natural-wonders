import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { img } from "@/lib/design";

type PillLinkProps = {
  href: string;
  children: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
  style?: CSSProperties;
  /** Opens in a new tab (e.g. social profiles). */
  external?: boolean;
};

/** Outlined pill link with a trailing arrow ("Explore Now", "Discuss Your Requirement"). */
export function PillLink({ href, children, tone = "dark", className = "", style, external }: PillLinkProps) {
  const toneClass =
    tone === "dark" ? "border-forest text-forest" : "border-sage-line text-white";
  const arrow = tone === "dark" ? "arrow-right-dark.svg" : "arrow-right-light.svg";

  return (
    <Link
      href={href}
      style={style}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className={`inline-flex items-center justify-center gap-[10px] rounded-[30px] border px-[clamp(20px,1.3021vw,25px)] py-[15px] text-[15px] leading-[1.21] whitespace-nowrap transition-[gap,background-color] duration-300 hover:gap-[16px] ${toneClass} ${className}`}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
      <Image src={img(arrow)} alt="" width={25.5} height={7.36} className="h-[7.36px] w-[25.5px]" />
    </Link>
  );
}
