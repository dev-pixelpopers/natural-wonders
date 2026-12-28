"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import { PillLink } from "@/components/ui/PillLink";
import type { InstagramPost } from "@/data/instagram";
import { Lines } from "@/components/ui/Lines";
import { img } from "@/lib/design";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Seconds between each tile's entrance (same as the Brands cards). */
const STAGGER = 0.2;
/** Posts shown in the two-column grid (phones and small tablets). */
const PHONE_POSTS = 4;

const isRemote = (src: string) => /^https?:\/\//.test(src);

function PostTile({ post }: { post: InstagramPost }) {
  const isVideo = post.mediaType === "VIDEO";
  const still = isVideo ? post.thumbnailUrl : post.mediaUrl;
  const label = post.caption ? post.caption.slice(0, 80) : "Instagram post";

  return (
    <a
      href={post.permalink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (opens Instagram)`}
      className="group relative block aspect-[1/1] lg:aspect-[4/5] overflow-hidden rounded-[10px] bg-stone"
    >
      {isVideo && !still ? (
        <video
          src={post.mediaUrl}
          muted
          loop
          playsInline
          preload="metadata"
          className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          onMouseEnter={(e) => e.currentTarget.play()}
          onMouseLeave={(e) => e.currentTarget.pause()}
        />
      ) : (
        <Image
          src={still ?? post.mediaUrl}
          // Was: alt="" (the link's aria-label still names it for screen readers; alt is for image search)
          alt={`Natural Wunderz on Instagram: ${label}`}
          fill
          sizes="(min-width: 1024px) 20vw, 50vw"
          unoptimized={isRemote(still ?? post.mediaUrl)}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      )}

      {/* Forest wash + Instagram mark on hover */}
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center bg-forest/55 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Image
          src={img("icon-instagram.png")}
          alt=""
          width={36}
          height={36}
          className="size-9 brightness-0 invert"
        />
      </span>

      {isVideo && (
        <span aria-hidden className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-forest/70 text-[10px] text-white">
          ▶
        </span>
      )}
    </a>
  );
}

/**
 * Heading, post grid and profile link. Entrance animation matches the Brands section:
 * heading from the left, copy from the right, then tiles slide up one after another.
 * Plain scroll, no pinning.
 */
export function InstagramGrid({
  posts,
  heading,
  body,
  profile,
}: {
  posts: InstagramPost[];
  heading: string;
  body: string;
  profile: { handle: string; url: string };
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Heading from the left, description from the right
        gsap
          .timeline({
            scrollTrigger: {
              trigger: headingRef.current,
              start: "top 75%",
              toggleActions: "play none none reverse",
            },
          })
          .from(headingRef.current, { x: -50, autoAlpha: 0, duration: 1, ease: "power3.out" })
          .from(descriptionRef.current, { x: 50, autoAlpha: 0, duration: 1, ease: "power3.out" }, "<0.15");

        // Tiles: time-based slide-up, 0.2s apart, once the paragraph is reached
        gsap.from("[data-insta-tile]", {
          y: 160,
          autoAlpha: 0,
          duration: 1.1,
          ease: "power3.out",
          stagger: STAGGER,
          scrollTrigger: {
            trigger: descriptionRef.current,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        });
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef}>
      {/* Same markup as SectionHeading's "split" layout, with refs for the animation */}
      <div className="flex flex-col gap-[clamp(24px,3.3334vw,64px)] text-white items-center lg:flex-row lg:items-end lg:justify-between">
        <div ref={headingRef} className="max-w-[1117px]">
          {/* <p className="mb-5 flex items-center gap-3 text-[14px] tracking-[0.12em] text-mint uppercase">
            <span aria-hidden className="h-px w-8 bg-current" />@{profile.handle}
          </p> */}
          <h2 className="font-valturin text-display uppercase text-center lg:text-left"><Lines text={heading} /></h2>
        </div>
        <p ref={descriptionRef} className="max-w-[492px] text-body text-center lg:text-right">
          {body}
        </p>
      </div>

      <ul className="mt-[clamp(40px,3.65vw,70px)] grid grid-cols-2 gap-[clamp(8px,1.0417vw,20px)] md:grid-cols-4 lg:grid-cols-5">
        {posts.map((post, i) => (
          // Two columns on small screens: show four posts so the grid stays even.
          <li
            key={post.id}
            data-insta-tile
            className={i >= PHONE_POSTS ? "hidden lg:block" : undefined}
          >
            <PostTile post={post} />
          </li>
        ))}
      </ul>

      <div className="mt-[clamp(40px,3.65vw,70px)] flex justify-center">
        <PillLink href={profile.url} tone="light" external>
          Follow @{profile.handle}
        </PillLink>
      </div>
    </div>
  );
}
