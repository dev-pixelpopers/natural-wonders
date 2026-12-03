import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { COOKIES_UPDATED, accessibility } from "@/data/legal";
import { withSeo } from "@/lib/site";

// Placeholder statement: needs review by the client (and counsel) before launch.
const intro = "Our commitment to making the Natural Wunderz website usable for everyone.";

export const metadata: Metadata = withSeo({ title: "Accessibility Statement", description: intro }, "/accessibility");

export default function AccessibilityPage() {
  return (
    <LegalPage
      title="Accessibility"
      href="/accessibility"
      updated={COOKIES_UPDATED}
      intro={intro}
      sections={accessibility}
    />
  );
}
