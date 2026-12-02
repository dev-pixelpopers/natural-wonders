import Image from "next/image";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/consent/CookieConsent";
import { contact, socials } from "@/data/content";
import { footerNav, legalNav } from "@/data/navigation";
import { img } from "@/lib/design";

type SiteFooterProps = {
  /** True when the page ends with the contact panel, whose form overhangs into the footer. */
  overlap?: boolean;
};

export function SiteFooter({ overlap = true }: SiteFooterProps) {
  return (
    // On xl screens the contact form overhangs into the footer by 164px; 292px leaves the 128px gap from Figma.
    <footer className={`bg-night px-4 pt-20 pb-[65px] text-white sm:pr-[133px] sm:pl-[125px] ${overlap ? "xl:pt-[292px]" : "xl:pt-[128px]"}`}>
      {/* Figma column widths need ~1860px; narrower desktops get proportional columns */}
      {/* <div className="grid grid-cols-2 gap-10 xl:grid-cols-4 3xl:grid-cols-[auto_312px_326px_445px] 3xl:gap-0"> */}
      {/* Laptop widths: each column takes its content's width and the spare room goes between them,
          so the email and "Contract Manufacturing" never wrap or run past the page edge */}
      <div className="grid grid-cols-2 gap-10 xl:grid-cols-[repeat(4,auto)] xl:justify-between 3xl:grid-cols-[auto_312px_326px_445px] 3xl:justify-normal 3xl:gap-0">
        <Link href="/" aria-label="Natural Wunderz home" className="col-span-2 xl:col-span-1">
          <Image src={img("logo.png")} alt="Natural Wunderz" width={201} height={117} className="h-[117px] w-[201px] object-fill" />
        </Link>

        {footerNav.map((column, i) => (
          <nav key={i} aria-label={i === 0 ? "Company" : "More"} className="mt-[5px]">
            {/* <ul className="text-[20px] leading-[40px] tracking-[-0.03em] capitalize"> */}
            <ul className="text-[20px] leading-[40px] tracking-[-0.03em] capitalize xl:whitespace-nowrap">
              {column.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-mint">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        
        <div className="col-span-2 flex flex-col gap-[6px] xl:col-span-1">
          {/* <address className="col-span-2 mt-[10px] flex flex-col xl:col-span-1 gap-[20px] text-[20px] leading-[20px] tracking-[-0.03em] not-italic"> */}
          <address className="mt-[10px] flex flex-col gap-[20px] text-[20px] leading-[20px] tracking-[-0.03em] not-italic">
          {/* <a href={`tel:${contact.phone}`} className="flex items-center gap-[22px]">
            <Image src={img("icon-phone.png")} alt="" width={32} height={32} className="size-[32px] brightness-0 invert" />
            {contact.phone}
          </a> */}
          {/* <a href={`mailto:${contact.email}`} className="flex items-center gap-[22px]"> */}
          <a href={`mailto:${contact.email}`} className="flex items-center gap-[22px] transition-colors hover:text-mint max-sm:break-all">
            {/* On phones the address may wrap instead of running off the screen */}
            {/* <Image src={img("icon-mail.png")} alt="" width={32} height={32} className="size-[32px] brightness-0 invert" /> */}
            <Image src={img("icon-mail.png")} alt="" width={32} height={32} className="size-[32px] shrink-0 brightness-0 invert" />
            {contact.email}
          </a>
        </address>
        <ul className="text-[18px] leading-[41px] tracking-[-0.02em] capitalize">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-[22px] transition-colors hover:text-mint ">
                {/* <div className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-white">
                  <Image src={s.icon} alt="" width={16} height={16} className="size-[20px] " />
                  </div> */}
                {/* span, not div: a div isn't allowed inside a link's text line; image size matches what's shown */}
                <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-white">
                  <Image src={s.icon} alt="" width={20} height={20} className="size-[20px]" />
                </span>
                
                {s.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        </div>
      </div>

      <div className="mt-16 flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between xl:mt-[129px]">
        <p className="text-[18px] leading-[35px] sm:ml-[6px]">© 2026 Natural Wunderz. All Rights Reserved.</p>
        <ul aria-label="Legal" className="flex flex-wrap gap-x-[37px] gap-y-2 text-[20px] leading-[33px] tracking-[0.02em] capitalize">
          {legalNav.map((link) => (
            <li key={link.href}>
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
