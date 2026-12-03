/**
 * Server wrappers for the sections shared across pages: each reads its copy
 * from the CMS (Pages → Shared sections) and hands it to the animated client
 * component. A section switched off under Shared sections disappears from
 * every page.
 */
import { CapabilityExplorer } from "@/components/sections/CapabilityExplorer";
import { Capabilities } from "@/components/sections/Capabilities";
import { Reach } from "@/components/sections/Reach";
import { Testimonials } from "@/components/sections/Testimonials";
import { WhyBrands } from "@/components/sections/WhyBrands";
import { getShared, getTestimonials } from "@/lib/content";

export async function SharedWhyBrands() {
  const s = (await getShared()).why_brands;
  return s ? <WhyBrands heading={s.heading} intro={s.intro} pillars={s.pillars} /> : null;
}

export async function SharedReach() {
  const s = (await getShared()).reach;
  return s ? <Reach statement={s.statement} stores={Number(s.stores) || 0} storesLabel={s.stores_label} retailers={s.retailers} /> : null;
}

export async function SharedCapabilities() {
  const s = (await getShared()).capabilities;
  return s ? <Capabilities heading={s.heading} items={s.items} /> : null;
}

export async function SharedCapabilityExplorer() {
  const s = (await getShared()).capabilities;
  return s ? <CapabilityExplorer items={s.items} /> : null;
}

export async function SharedTestimonials() {
  const [shared, testimonials] = await Promise.all([getShared(), getTestimonials()]);
  if (!shared.testimonials || !testimonials.length) return null;
  return <Testimonials heading={shared.testimonials.heading} testimonials={testimonials} />;
}
