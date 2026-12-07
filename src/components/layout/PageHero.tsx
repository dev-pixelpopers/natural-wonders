import Image from "next/image";
import Link from "next/link";
// Header now rendered once in the root layout (outside <main>):
// import { SiteHeader } from "@/components/layout/SiteHeader";
import { img } from "@/lib/design";
import { InlineArt } from "@/components/ui/InlineArt";
import { HERO_GLOW_LEFT, HERO_GLOW_RIGHT, HERO_LEAVES } from "@/components/ui/heroArt";
import { absoluteUrl } from "@/lib/site";

type Crumb = { label: string; href?: string };

type PageHeroProps = {
  title: React.ReactNode;
  intro?: React.ReactNode;
  /** Trail after "Home"; the last item is the current page. */
  crumbs: Crumb[];
  /** Optional element on the right of the intro (a badge, a link). */
  aside?: React.ReactNode;
  children?: React.ReactNode;
};

/** Inner-page hero: the homepage glows and leaves, breadcrumb, display title and intro. */
export function PageHero({ title, intro, crumbs, aside, children }: PageHeroProps) {
  const trail: Crumb[] = [{ label: "Home", href: "/" }, ...crumbs];
  // schema.org BreadcrumbList from the same trail (the current page, last, has no link)
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href && { item: absoluteUrl(c.href) }),
    })),
  };

  return (
    <section className="relative isolate">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {/* Starts one header-height above the section so the glows sit where they did when the header was inside it */}
      {/* <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-x-clip"> */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[calc(-1*var(--site-header-h))] bottom-0 -z-10 overflow-x-clip">
        {/* Performance: was an <img> (next/image) and the page's LCP element; now inline SVG (see ui/heroArt.ts).
        <Image
          src={img("hero-glow-right.svg")}
          alt=""
          width={1808}
          height={1680}
          priority
          // Was: "absolute top-[-550px] right-[-478px] h-[1680px] w-[1808px] max-w-none"
          className="absolute top-[clamp(-550px,-28.6459vw,-275px)] right-[clamp(-478px,-24.8959vw,-239px)] h-[clamp(840px,87.5vw,1680px)] w-[clamp(904px,94.1667vw,1808px)] max-w-none"
        />
        */}
        <InlineArt svg={HERO_GLOW_RIGHT} className="absolute top-[clamp(-550px,-28.6459vw,-275px)] right-[clamp(-478px,-24.8959vw,-239px)] h-[clamp(840px,87.5vw,1680px)] w-[clamp(904px,94.1667vw,1808px)] max-w-none" />
        {/* Performance: was an <img> (next/image) and the page's LCP element; now inline SVG (see ui/heroArt.ts).
        <Image
          src={img("hero-glow-left.svg")}
          alt=""
          width={1698}
          height={1325}
          // Was: "absolute top-[200px] left-[-764px] h-[1325px] w-[1698px] max-w-none opacity-80"
          className="absolute top-[clamp(100px,10.4167vw,200px)] left-[clamp(-764px,-39.7917vw,-382px)] h-[clamp(662.5px,69.0105vw,1325px)] w-[clamp(849px,88.4375vw,1698px)] max-w-none opacity-80"
        />
        */}
        <InlineArt svg={HERO_GLOW_LEFT} className="absolute top-[clamp(100px,10.4167vw,200px)] left-[clamp(-764px,-39.7917vw,-382px)] h-[clamp(662.5px,69.0105vw,1325px)] w-[clamp(849px,88.4375vw,1698px)] max-w-none opacity-80" />
        {/* Performance: was an <img> (next/image) and the page's LCP element; now inline SVG (see ui/heroArt.ts).
        <Image
          src={img("hero-leaves.svg")}
          alt=""
          width={1578}
          height={813}
          // Was: "absolute top-[260px] left-1/2 h-[813px] w-[1578px] max-w-none -translate-x-1/2 opacity-70"
          className="absolute top-[clamp(130px,13.5417vw,260px)] left-1/2 h-[clamp(406.5px,42.3438vw,813px)] w-[clamp(789px,82.1875vw,1578px)] max-w-none -translate-x-1/2 opacity-70"
        />
        */}
        <InlineArt svg={HERO_LEAVES} className="absolute top-[clamp(130px,13.5417vw,260px)] left-1/2 h-[clamp(406.5px,42.3438vw,813px)] w-[clamp(789px,82.1875vw,1578px)] max-w-none -translate-x-1/2 opacity-70" />
      </div>

      {/* <SiteHeader /> */}

      <div className="mx-auto max-w-[1726px] px-gutter-x pt-[clamp(40px,3.125vw,60px)] pb-[clamp(80px,6.25vw,120px)]">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center justify-center gap-3 text-[14px] tracking-[0.08em] text-sage-pale uppercase">
            {trail.map((crumb, i) => (
              <li key={crumb.label} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden className="size-[5px] rounded-full bg-mint/70" />}
                {crumb.href && i < trail.length - 1 ? (
                  <Link href={crumb.href} className="transition-colors hover:text-cream">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-cream">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <h1 className="mx-auto mt-[clamp(18px,1.6667vw,32px)] max-w-[1500px] text-center font-valturin text-[clamp(3rem,7.3vw,8.75rem)] leading-[0.95] tracking-[-0.01em] text-cream uppercase">
          {title}
        </h1>

        {(intro || aside) && (
          <div className="relative mt-[clamp(22px,2.0834vw,40px)] flex flex-col items-center gap-[clamp(22px,2.0834vw,40px)] xl:block">
            {/* Was: <p className="mx-auto max-w-[945px] text-center text-lead text-cream">. QA 1440–1280: the centred intro ran under the
                round badge on the right. With a badge, from xl the intro also leaves room for the badge on both sides (keeps it centred). */}
            {intro && (
              <p className={`mx-auto max-w-[945px] text-center text-lead text-cream ${aside ? "xl:max-w-[min(945px,calc(100%-2*clamp(180px,10.9375vw,210px)-48px))]" : ""}`}>
                {intro}
              </p>
            )}
            {aside && <div className="xl:absolute xl:top-[-30px] xl:right-0">{aside}</div>}
          </div>
        )}

        {children}
      </div>
    </section>
  );
}

/** The dashed-circle badge from the homepage hero, linking anywhere. */
export function CircleBadge({ href, label }: { href: string; label: string }) {
  // QA mobile: the badge was large for a phone and its arrow sat right of centre. Below sm it is 150px with the arrow
  // centred over the label (max-sm: classes); from sm it is unchanged.
  return (
    <Link
      href={href}
      // Was: className="group relative flex size-[clamp(180px,10.9375vw,210px)] shrink-0 flex-col items-center justify-center text-center"
      // Was: size-[clamp(180px,10.9375vw,210px)] (floored at 180px, overlapped the category pills at 1280). Now floors at 160px.
      className="group relative flex size-[clamp(160px,10.9375vw,210px)] shrink-0 flex-col items-center justify-center text-center max-sm:size-[150px]"
    >
      <Image
        src={img("circle-dashed-lg.png")}
        alt=""
        fill
        sizes="210px"
        className="object-contain transition-transform duration-700 group-hover:rotate-45"
      />
      <Image
        src={img("arrow-diagonal.svg")}
        alt=""
        width={41}
        height={41}
        // Was: className="relative ml-[12px] size-[clamp(34px,2.1355vw,41px)] -rotate-45 object-contain"
        className="relative ml-[12px] size-[clamp(34px,2.1355vw,41px)] -rotate-45 object-contain max-sm:ml-0 max-sm:size-[30px]"
      />
      {/* Was: className="relative mt-[14px] w-[clamp(116px,7.0313vw,135px)] text-[clamp(19px,1.0938vw,21px)] leading-[1.21] text-cream" */}
      {/* Was: text-[clamp(19px,1.0938vw,21px)] (floored at 19px). Now floors at 16px. */}
      <span className="relative mt-[14px] w-[clamp(116px,7.0313vw,135px)] text-[clamp(16px,1.0938vw,21px)] leading-[1.21] text-cream max-sm:mt-[10px] max-sm:w-[110px] max-sm:text-[17px]">
        {label}
      </span>
    </Link>
  );
}
