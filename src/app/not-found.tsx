import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Lines } from "@/components/ui/Lines";
import { PillLink } from "@/components/ui/PillLink";
import { getShared } from "@/lib/content";

export const metadata: Metadata = { title: "Page Not Found", robots: { index: false } };

/** Copy: CMS → Pages → Shared sections → 404 page. */
export default async function NotFound() {
  const copy = (await getShared()).not_found!;
  return (
    <>
      <main className="relative overflow-x-clip bg-forest pb-[clamp(96px,10vw,180px)]">
        <PageHero crumbs={[{ label: "Page Not Found" }]} title={<Lines text={copy.title} />} intro={copy.intro}>
          <div className="mt-[clamp(26px,2.5vw,48px)] flex flex-wrap justify-center gap-4">
            <PillLink href="/" tone="light">
              {copy.home_label}
            </PillLink>
            <PillLink href="/contact" tone="light">
              {copy.contact_label}
            </PillLink>
          </div>
        </PageHero>
      </main>
      <SiteFooter overlap={false} />
    </>
  );
}
