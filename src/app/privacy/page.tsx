import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { pageMetadata } from "@/lib/content";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("privacy");
}

/** Text: CMS → Pages → Privacy Policy → Page content. */
export default function Page() {
  return <LegalPage slug="privacy" />;
}
