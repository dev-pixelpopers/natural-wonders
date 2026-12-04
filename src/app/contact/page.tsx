import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
import { CornerCard } from "@/components/ui/CornerCard";
import { Lines } from "@/components/ui/Lines";
import { assertPublished, fill, getSite, pageMetadata, socialLinks } from "@/lib/content";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("contact");
}

/**
 * Copy: CMS → Pages → Contact. In the cards, {email}, {phone} and {location}
 * are filled in from Site settings → Company.
 */
export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const [{ interest }, { sections: s }, site] = await Promise.all([searchParams, assertPublished("contact"), getSite()]);
  // ?interest=brands pre-selects the form's "Area of interest" (when it's one of its choices).
  const defaultInterest = typeof interest === "string" ? interest : undefined;
  const socials = socialLinks(site);

  const company = { email: site.company_email, phone: site.company_phone ?? "", location: site.company_location };
  const channels = (s.channels?.items ?? [])
    .map((c) => ({ ...c, value: fill(c.value, company), href: c.href ? fill(c.href, company) : undefined }))
    // A card whose value came out empty (e.g. no phone saved) is left out.
    .filter((c) => c.value.trim() !== "");

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        <PageHero crumbs={[{ label: "Contact" }]} title={<Lines text={s.hero!.title} />} intro={s.hero!.intro} />

        {s.channels && (
          <section className="px-gutter-x">
            <ul className={`mx-auto grid max-w-[1400px] gap-10 md:gap-8 ${channels.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
              {channels.map((c, i) => {
                const inner = (
                  <div className="flex h-full flex-col items-center gap-4 px-[clamp(16px,1.25vw,24px)] py-[clamp(26px,2.5vw,48px)] text-center text-white">
                    <span className="relative flex size-[clamp(50px,3.75vw,72px)] items-center justify-center rounded-full border border-white/60">
                      {c.icon && <Image src={c.icon} alt="" width={32} height={32} className="size-[32px] object-contain brightness-0 invert" />}
                    </span>
                    <p className="text-[14px] tracking-[0.12em] text-mint uppercase">{c.label}</p>
                    {/* Was: <p className="font-valturin text-[clamp(1.5rem,2vw,2.25rem)] leading-[1] break-all sm:break-normal">
                        QA mobile: the email address broke mid-word ("…wunderz.co / m"). An email now stays on one line on phones,
                        its size easing down with the screen width so it fits; other values keep the old behaviour. */}
                    <p
                      className={`font-valturin text-[clamp(1.5rem,2vw,2.25rem)] leading-[1] ${
                        String(c.value).includes("@") ? "max-sm:text-[min(1.5rem,5.6vw)] max-sm:whitespace-nowrap" : "break-all sm:break-normal"
                      }`}
                    >
                      {c.value}
                    </p>
                    <p className="text-[15px] text-white/80">{c.note}</p>
                  </div>
                );
                return (
                  <li key={`${c.label}-${i}`} style={{ rotate: `${(i - (channels.length - 1) / 2) * 2}deg` }}>
                    <CornerCard className="h-full">
                      {c.href ? (
                        <a href={c.href} className="block h-full transition-opacity hover:opacity-85">
                          {inner}
                        </a>
                      ) : (
                        inner
                      )}
                    </CornerCard>
                  </li>
                );
              })}
            </ul>

            <div className="mx-auto mt-[clamp(35px,3.3334vw,64px)] flex max-w-[1400px] flex-wrap items-center justify-center gap-x-[clamp(22px,2.0834vw,40px)] gap-y-4 text-[clamp(16px,0.9375vw,18px)] text-cream">
              {socials.length > 0 && <span className="text-sage-pale">{s.channels.follow_label}</span>}
              {socials.map((social) => (
                <a key={social.key} href={social.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 capitalize hover:text-mint">
                  {social.icon && <Image src={social.icon} alt="" width={18} height={18} className="size-[18px] brightness-0 invert" />}
                  {social.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
              {s.channels.faq_label && (
                <Link href={s.channels.faq_href || "/resources#faq"} className="underline underline-offset-4 hover:text-mint">
                  {s.channels.faq_label}
                </Link>
              )}
            </div>
          </section>
        )}

        {/* Was: <Contact title={s.contact?.title} intro={s.contact?.intro} defaultInterest={defaultInterest} />
            QA: no "Inquire Now" link on the Contact page itself. */}
        <Contact title={s.contact?.title} intro={s.contact?.intro} defaultInterest={defaultInterest} showLink={false} />
      </main>
      <SiteFooter />
    </>
  );
}
