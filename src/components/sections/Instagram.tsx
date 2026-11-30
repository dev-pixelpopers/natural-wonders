import { getInstagramPosts } from "@/lib/instagram";
import { InstagramGrid } from "./InstagramGrid";

/** Homepage "Follow Us On Instagram" feed, between Testimonials and Contact. */
export async function Instagram() {
  const posts = await getInstagramPosts();

  return (
    <section id="instagram" className="relative isolate px-4 pt-[clamp(120px,10.4vw,200px)] sm:px-[94px] sm:pr-[100px]">
      <InstagramGrid posts={posts} />
    </section>
  );
}
