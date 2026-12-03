import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { contact } from "@/data/content";
import { legalNav } from "@/data/navigation";

export type LegalSection = { heading: string; body: string[] };

type LegalPageProps = {
  title: string;
  href: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

/** Shared layout for Terms, Privacy and Returns: hero, side navigation and a cream reading panel. */
export function LegalPage({ title, href, updated, intro, sections }: LegalPageProps) {
  return (
    <>
      <main className="relative overflow-x-clip bg-forest pb-[clamp(96px,10vw,180px)]">
        <PageHero crumbs={[{ label: title }]} title={title} intro={intro} />

        <div className="mx-auto grid max-w-[1500px] gap-[clamp(40px,3.3334vw,64px)] px-gutter-x lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-10 lg:self-start">
            <nav aria-label="Legal">
              <ul className="flex flex-wrap gap-3 lg:flex-col">
                {legalNav.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={l.href === href ? "page" : undefined}
                      className={`block rounded-[10px] px-[clamp(16px,1.0417vw,20px)] py-4 text-[clamp(16px,0.9375vw,18px)] leading-[0.9] tracking-[-0.02em] text-white uppercase transition-colors ${
                        l.href === href ? "bg-sage-ink" : "bg-sage-light/40 hover:bg-sage-light/70"
                      }`}
                    >
                      {l.label}
                    </Link>
                    {/* The current page's sections open directly under its tab (desktop) */}
                    {l.href === href && (
                      <ol
                        aria-label={`${title} sections`}
                        className="mt-3 mb-2 hidden flex-col gap-3 border-l border-sage-line/40 pl-[clamp(16px,1.0417vw,20px)] text-[15px] text-sage-pale lg:flex"
                      >
                        {sections.map((s, i) => (
                          <li key={s.heading}>
                            <a href={`#section-${i + 1}`} className="hover:text-cream">
                              {i + 1}. {s.heading}
                            </a>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
            {/* Was a separate list below all the tabs; now nested under the active tab above.
            <ol className="mt-10 hidden flex-col gap-3 text-[15px] text-sage-pale lg:flex">
              {sections.map((s, i) => (
                <li key={s.heading}>
                  <a href={`#section-${i + 1}`} className="hover:text-cream">
                    {i + 1}. {s.heading}
                  </a>
                </li>
              ))}
            </ol>
            */}
          </aside>

          <article className="rounded-[33px] bg-sand px-[clamp(24px,2.9167vw,56px)] py-[clamp(48px,3.3334vw,64px)] text-forest">
            <p className="text-[14px] tracking-[0.1em] text-sage-ink uppercase">Last updated {updated}</p>
            <div className="mt-[clamp(22px,2.0834vw,40px)] flex flex-col gap-[clamp(26px,2.5vw,48px)]">
              {sections.map((s, i) => (
                <section key={s.heading} id={`section-${i + 1}`} className="scroll-mt-10">
                  <h2 className="font-valturin text-[clamp(1.75rem,2.4vw,2.75rem)] leading-[0.95] uppercase">
                    {i + 1}. {s.heading}
                  </h2>
                  <div className="mt-[clamp(16px,1.0417vw,20px)] flex flex-col gap-4 text-[clamp(16px,0.9375vw,18px)] leading-[1.6]">
                    {s.body.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <p className="mt-[clamp(31px,2.9167vw,56px)] border-t border-forest/15 pt-[clamp(18px,1.6667vw,32px)] text-[clamp(16px,0.8855vw,17px)] leading-[1.6]">
              Questions about this page? Contact us at{" "}
              <a href={`mailto:${contact.email}`} className="underline hover:text-sage-ink">
                {contact.email}
              </a>
              {/* Phone number removed from the site */}
              {/* {" "}
              or{" "}
              <a href={`tel:${contact.phone}`} className="underline hover:text-sage-ink">
                {contact.phone}
              </a> */}
              .
            </p>
          </article>
        </div>
      </main>
      <SiteFooter overlap={false} />
    </>
  );
}
