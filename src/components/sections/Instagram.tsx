import { getInstagramPosts, getShared } from "@/lib/content";
import { InstagramGrid } from "./InstagramGrid";

/** Homepage "Follow Us On Instagram" feed (CMS → Shared sections → Instagram; token in Site settings). */
export async function Instagram() {
  const [shared, posts] = await Promise.all([getShared(), getInstagramPosts()]);
  const copy = shared.instagram;
  if (!copy) return null;

  return (
    // Side padding was px-4 sm:px-[94px] sm:pr-[100px]; now the page gutter (94px) with the 100px right side kept
    <section id="instagram" className="relative isolate px-gutter-x pr-[clamp(16px,5.2084vw,100px)] pt-[clamp(120px,10.4167vw,200px)]">
      <InstagramGrid
        posts={posts}
        heading={copy.heading}
        body={copy.body}
        profile={{ handle: String(copy.handle).replace(/^@/, ""), url: copy.url }}
      />
    </section>
  );
}
