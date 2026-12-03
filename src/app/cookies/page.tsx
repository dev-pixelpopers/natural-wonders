import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { COOKIES_UPDATED, cookies } from "@/data/legal";
import { withSeo } from "@/lib/site";

// Placeholder legal copy: needs review by the client's counsel before launch.
const intro = "How Natural Wunderz uses cookies and similar technologies, and how you can control them.";

export const metadata: Metadata = withSeo({ title: "Cookie Policy", description: intro }, "/cookies");

export default function CookiesPage() {
  return <LegalPage title="Cookie Policy" href="/cookies" updated={COOKIES_UPDATED} intro={intro} sections={cookies} />;
}
