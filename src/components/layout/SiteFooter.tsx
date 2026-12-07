import Image from "next/image";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/consent/CookieConsent";
import { copyrightLine, getNavigation, getSite, socialLinks } from "@/lib/content";
import { img } from "@/lib/design";

type SiteFooterProps = {
  /** True when the page ends with the contact panel, whose form overhangs into the footer. */
  overlap?: boolean;
};

/** Menus: Settings → Navigation. Email, social links and copyright: Site settings. */
export async function SiteFooter({ overlap = true }: SiteFooterProps) {
  const [site, nav] = await Promise.all([getSite(), getNavigation()]);
  const footerNav = nav.footer.filter((column) => column.length > 0);
  const legalNav = nav.legal;
  // The email leads the list, then the social profiles (CMS → Site settings → Company / Social).
  const socials = [
    ...(site.company_email ? [{ key: "email", label: site.company_email, href: `mailto:${site.company_email}`, icon: "/assets/images/icon-mail.png" as string | null }] : []),
    ...socialLinks(site),
  ];

  return (
    // On xl screens the contact form overhangs into the footer by --contact-overhang (164px at 1920); adding it to the
    // 128px gap from Figma gives the old 292px. Side padding sm:pr-[133px] sm:pl-[125px] is now fluid, landing on those values at 1920.
    // <footer className={`bg-night px-4 pt-20 pb-[65px] text-white sm:pr-[133px] sm:pl-[125px] ${overlap ? "xl:pt-[292px]" : "xl:pt-[128px]"}`}>
    // Was: <footer className={`bg-night pr-... (no `relative`). Positioned now so it paints over decorative overflow from
    // earlier isolated sections (e.g. the About page's Reach arc), which otherwise washed out the footer.
    <footer className={`relative bg-night pr-[clamp(16px,6.9271vw,133px)] pl-[clamp(16px,6.5105vw,125px)] pt-[clamp(64px,6.6667vw,128px)] pb-[clamp(40px,3.3855vw,65px)] text-white ${overlap ? "xl:pt-[calc(var(--contact-overhang)+clamp(64px,6.6667vw,128px))]" : ""}`}>
      {/* Figma column widths need ~1860px; narrower desktops get proportional columns */}
      {/* <div className="grid grid-cols-2 gap-10 xl:grid-cols-4 3xl:grid-cols-[auto_312px_326px_445px] 3xl:gap-0"> */}
      {/* Laptop widths: each column takes its content's width and the spare room goes between them,
          so the email and "Contract Manufacturing" never wrap or run past the page edge */}
      <div className="grid grid-cols-1 gap-[clamp(24px,2.0834vw,40px)] xl:grid-cols-[repeat(4,auto)] xl:justify-between 3xl:grid-cols-[auto_312px_326px_445px] 3xl:justify-normal 3xl:gap-0">
        {/* Was: className="col-span-2 xl:col-span-1": in the one-column grid, col-span-2 added a hidden second column,
            which put the two link lists side by side below xl. Now every block gets its own row until xl. */}
        <Link href="/" aria-label="Natural Wunderz home">
          <Image src={img("logo.png")} alt="Natural Wunderz" width={201} height={117} className="h-[clamp(81.5px,6.0938vw,117px)] w-[clamp(140px,10.4688vw,201px)] object-fill" />
        </Link>

        {footerNav.map((column, i) => (
          <nav key={i} aria-label={i === 0 ? "Company" : "More"} className="mt-[5px]">
            {/* <ul className="text-[20px] leading-[40px] tracking-[-0.03em] capitalize"> */}
            <ul className="text-[clamp(16px,1.0417vw,20px)] leading-[2] tracking-[-0.03em] capitalize xl:whitespace-nowrap">
              {column.map((link, j) => (
                <li key={`${link.href}-${j}`}>
                  <Link href={link.href} {...(link.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="transition-colors hover:text-mint">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        
        {/* Was: className="col-span-2 flex flex-col gap-[6px] xl:col-span-1" */}
        <div className="flex flex-col gap-[6px]">
        <ul className="text-[clamp(16px,0.9375vw,18px)] leading-[2.278] tracking-[-0.02em] capitalize flex flex-col gap-[2px]">
          {socials.map((s) => (
            <li key={s.label}>
              {/* The list is capitalize for the platform names; the email address keeps its own (lower) case */}
              <a href={s.href} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-[clamp(14px,1.1459vw,22px)] transition-colors hover:text-mint ${s.href.startsWith("mailto:") ? "normal-case" : ""}`}>
                {/* <div className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white">
                  <Image src={s.icon} alt="" width={16} height={16} className="size-[20px] " />
                  </div> */}
                {/* span, not div: a div isn't allowed inside a link's text line; image size matches what's shown */}
                <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-white">
                  {s.icon ? (
                    <Image src={s.icon} alt="" width={20} height={20} className="size-[20px]" />
                  ) : (
                    <span aria-hidden className="text-[13px] font-semibold text-night">{s.label.charAt(0)}</span>
                  )}
                </span>
                
                {s.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        </div>
      </div>

      {/* Was: flex-col-reverse sm:flex-row sm:items-center sm:justify-between / sm:ml-[6px]. Below xl: copyright, then the legal links, one per row; side by side from xl */}
      {/* Was: flex flex-col ... (copyright above the links). Below xl the copyright now comes last (flex-col-reverse); below sm both rows are 14px */}
      <div className="mt-[clamp(64px,6.7188vw,129px)] flex flex-col-reverse gap-[clamp(16px,1.25vw,24px)] xl:flex-row xl:items-center xl:justify-between">
        <p className="text-[clamp(16px,0.9375vw,18px)] leading-[1.944] max-sm:text-[14px] max-sm:leading-[1.6] xl:ml-[6px]">{copyrightLine(site)}</p>
        <ul aria-label="Legal" className="flex flex-wrap gap-x-[clamp(20px,1.9271vw,37px)] gap-y-2 text-[clamp(16px,1.0417vw,20px)] leading-[1.65] tracking-[0.02em] capitalize max-sm:gap-x-4 max-sm:text-[14px]">
          {legalNav.map((link, j) => (
            <li key={`${link.href}-${j}`}>
              <Link href={link.href} className="transition-colors hover:text-mint">
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            {/* Reopens the cookie preferences dialog */}
            <CookieSettingsButton className="cursor-pointer capitalize transition-colors hover:text-mint" />
          </li>
        </ul>
      </div>
    </footer>
  );
}
