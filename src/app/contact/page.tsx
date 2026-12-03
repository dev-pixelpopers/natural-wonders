import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/Contact";
import { CornerCard } from "@/components/ui/CornerCard";
import { contact, interestOptions, socials, type Interest } from "@/data/content";
import { img } from "@/lib/design";
import { withSeo } from "@/lib/site";

export const metadata: Metadata = withSeo({
  title: "Contact",
  description: "Get in touch with Natural Wunderz about carrying our brands, our products or Contract Manufacturing.",
}, "/contact");

const isInterest = (v: unknown): v is Interest => interestOptions.some((o) => o.value === v);

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  // /contact?interest=private-label pre-selects the form's area of interest
  const { interest } = await searchParams;
  const defaultInterest = isInterest(interest) ? interest : undefined;

  const channels = [
    {
      label: "Email Us",
      value: contact.email,
      href: `mailto:${contact.email}`,
      icon: img("icon-mail.png"),
      note: "We reply within one business day",
    },
    {
      label: "Location",
      value: "Southern California",
      href: undefined,
      // icon: img("icon-manufacturing.png"),
      icon: img("icon-pin.svg"),
      note: "Meetings by appointment",
    },
  ];

  return (
    <>
      <main className="relative overflow-x-clip bg-forest">
        <PageHero
          crumbs={[{ label: "Contact" }]}
          title={
            <>
              Let’s Talk About
              <br />
              What’s Next.
            </>
          }
          intro="Interested in carrying our brands, learning more about our products or exploring Contract Manufacturing? We’d love to hear from you."
        />

        <section className="px-gutter-x">
          <ul className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-2 md:gap-8">
            {channels.map((c, i) => {
              const inner = (
                <div className="flex h-full flex-col items-center gap-4 px-[clamp(16px,1.25vw,24px)] py-[clamp(26px,2.5vw,48px)] text-center text-white">
                  <span className="relative flex size-[clamp(50px,3.75vw,72px)] items-center justify-center rounded-full border border-white/60">
                    <Image src={c.icon} alt="" width={32} height={32} className="size-[32px] object-contain brightness-0 invert" />
                  </span>
                  <p className="text-[14px] tracking-[0.12em] text-mint uppercase">{c.label}</p>
                  <p className="font-valturin text-[clamp(1.5rem,2vw,2.25rem)] leading-[1] break-all sm:break-normal">{c.value}</p>
                  <p className="text-[15px] text-white/80">{c.note}</p>
                </div>
              );
              return (
                // <li key={c.label} style={{ rotate: `${(i - 1) * 2}deg` }}>
                // Tilt spreads evenly around the middle, so two cards lean -1° / +1° (three would be -2° / 0° / +2°)
                <li key={c.label} style={{ rotate: `${(i - (channels.length - 1) / 2) * 2}deg` }}>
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
            <span className="text-sage-pale">Follow along</span>
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 capitalize hover:text-mint">
                <Image src={s.icon} alt="" width={18} height={18} className="size-[18px] brightness-0 invert" />
                {s.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
            <Link href="/resources#faq" className="underline underline-offset-4 hover:text-mint">
              Read our FAQs
            </Link>
          </div>
        </section>

        <Contact
          title="Send Us a Message."
          intro="Share a brief description of what you have in mind, and our team will get back to you."
          defaultInterest={defaultInterest}
        />
      </main>
      <SiteFooter />
    </>
  );
}
