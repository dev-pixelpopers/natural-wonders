import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { pageMetadata } from "@/lib/content";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("returns");
}

/** Text: CMS → Pages → Returns → Page content. */
export default function Page() {
  return <LegalPage slug="returns" />;
}
