import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { pageMetadata } from "@/lib/content";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("accessibility");
}

/** Text: CMS → Pages → Accessibility Statement → Page content. */
export default function Page() {
  return <LegalPage slug="accessibility" />;
}
