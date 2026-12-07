import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/forms/ContactForm";
import { getShared } from "@/lib/content";
import { Lines } from "@/components/ui/Lines";
import { img } from "@/lib/design";

type ContactProps = {
  /** This page's own heading and intro (CMS → the page → Contact panel); empty = the shared text. */
  title?: string | null;
  intro?: string | null;
  /** Pre-selects the form's "Area of Interest". */
  defaultInterest?: string;
  /** Show the panel's "Inquire Now →" link (default). QA: hidden on the Contact page, where it only linked to itself. */
  showLink?: boolean;
};

/** The contact panel and form. Copy: CMS → Pages → Shared sections → Contact panel / Contact form. */
// Was: export async function Contact({ title, intro, defaultInterest }: ContactProps) {
export async function Contact({ title, intro, defaultInterest, showLink = true }: ContactProps) {
  const shared = await getShared();
  const panel = shared.contact;
  const form = shared.contact_form;
  if (!panel || !form) return null;

  return (
    // Side padding was sm:px-[94px] sm:pr-[100px]; now the page gutter (94px) with the 100px right side kept
    // Was: className="relative isolate px-gutter-x ..." (no z-10). z-10 keeps the form's overhang above the footer, which is now `relative`.
    <section id="contact" className="relative isolate z-10 px-gutter-x pr-[clamp(16px,5.2084vw,100px)] pt-[clamp(120px,13.6vw,261px)]">
      {/* The page turns dark two thirds of the way down the panel (488px of its 650px at 1920) */}
      {/* <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 bg-night" style={{ top: "calc(clamp(120px, 13.6vw, 261px) + 488px)" }} /> */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 bg-night" style={{ top: "calc(clamp(120px, 13.6vw, 261px) + clamp(390px, 25.4167vw, 488px))" }} />

      {/* Was: xl:grid-cols-[minmax(360px,1fr)_minmax(0,723px)]. QA 1440–1280: the form column took 723px whenever it could, so long
          heading words ("CAPABILITIES", "GENTLEMEN", "CATEGORIES") ran behind the form. The form column now scales with the
          viewport (723px at 1920) and leaves the heading its room. */}
      <div className="grid min-h-[clamp(520px,33.8542vw,650px)] gap-10 rounded-[10px] border border-[#dbdbdb] bg-sage p-6 sm:pr-[clamp(24px,5.4167vw,104px)] sm:pl-[clamp(24px,2.3438vw,45px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,clamp(440px,37.6vw,723px))] xl:gap-[clamp(24px,1.6667vw,32px)] xl:p-0 xl:pr-[clamp(24px,5.4167vw,104px)] xl:pl-[clamp(24px,2.3438vw,45px)]">
        <div className="flex flex-col xl:pt-[clamp(48px,4.2188vw,81px)] xl:pb-[clamp(28px,2.2396vw,43px)] items-center justify-center text-center xl:items-start xl:text-left">
          <h2 className="max-w-[638px] font-valturin text-display text-white uppercase">
            <Lines text={title || panel.title} />
          </h2>
          <p className="mt-[clamp(16px,1.1459vw,22px)] max-w-[582px] text-[clamp(16px,1.0417vw,20px)] leading-[1.4] tracking-[-0.03em] text-white">
            {intro || panel.intro}
          </p>

          {showLink && (
          <div className="mt-[clamp(40px,4.4271vw,85px)] flex max-w-[535px] flex-wrap items-center justify-between gap-[clamp(16px,1.25vw,24px)] text-white capitalize">
            {/* <a href={`tel:${contact.phone}`} className="flex items-center gap-[29px]">
              <span className="relative size-[49px] shrink-0">
                <Image src={img("phone-circle.svg")} alt="" width={49} height={49} className="size-[49px]" />
                <Image
                  src={img("icon-call.png")}
                  alt=""
                  width={22}
                  height={22}
                  className="absolute top-[13px] left-[12px] size-[22px] brightness-0 invert"
                />
              </span>
              <span className="flex flex-col">
                <span className="text-[18px] leading-[24px] tracking-[-0.03em]">Call us</span>
                <span className="text-[26px] leading-[30px] tracking-[-0.03em]">{contact.phone}</span>
              </span>
            </a> */}
            <Link href={panel.link_href || "/contact"} className="flex items-center gap-[2px] text-[clamp(16px,1.0417vw,20px)] leading-[1.8] tracking-[-0.03em] transition-opacity hover:opacity-70">
              {panel.link_label}
              <Image src={img("arrow-inquire.svg")} alt="" width={13} height={11} className="h-[11px] w-[12.75px]" />
            </Link>
          </div>
          )}
        </div>

        <div className="xl:mt-[clamp(40px,3.3855vw,65px)] xl:-mb-(--contact-overhang) xl:self-start">
          <ContactForm defaultInterest={defaultInterest} copy={form} />
        </div>
      </div>
    </section>
  );
}
