"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { PillLink } from "@/components/ui/PillLink";
import type { NavLink, SocialLink } from "@/lib/content";
import { img } from "@/lib/design";

function MenuLines({ open }: { open: boolean }) {
  return (
    <span className="relative flex h-[6px] w-[25px] flex-col justify-between" aria-hidden>
      <span
        className={`h-px w-full bg-cream transition-transform duration-300 ${open ? "translate-y-[2.5px] rotate-45" : ""}`}
      />
      <span
        className={`h-px w-full bg-cream transition-transform duration-300 ${open ? "-translate-y-[2.5px] -rotate-45" : ""}`}
      />
    </span>
  );
}

const noopSubscribe = () => () => {};

export type HeaderMenuCopy = { tagline: string; button_label: string; button_href: string };

/** Menus, email and social links come from the CMS via the root layout (Settings → Navigation, Site settings). */
export function SiteHeader({
  nav: mainNav,
  email,
  socials,
  menu,
}: {
  nav: NavLink[];
  email: string;
  socials: SocialLink[];
  menu: HeaderMenuCopy;
}) {
  // The menu is portalled to <body> so it escapes the hero's stacking context; only after hydration.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Lock page scroll and listen for Escape while the menu is open
  useEffect(() => {
    if (!open) return;
    const menuButton = menuButtonRef.current;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    // Everything behind the menu can't be tabbed into or read out while it is open (keeps focus in the menu)
    const behind = [...document.body.children].filter(
      (el) => el.id !== "site-menu" && !el.hasAttribute("inert"),
    ) as HTMLElement[];
    behind.forEach((el) => (el.inert = true));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      // Return focus to the Menu button when the menu closes
      menuButton?.focus();
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Fixed height (--site-header-h in globals.css) so hero glows can reach up behind it */}
      <header className="relative z-10 flex h-(--site-header-h) items-start justify-between px-[clamp(16px,2.9167vw,56px)] pt-(--header-pt)">
        <Link href="/" aria-label="Natural Wunderz home">
          <Image
            src={img("logo.png")}
            alt="Natural Wunderz"
            width={164}
            height={95}
            priority
            className="h-auto w-(--logo-w) object-fill sm:h-[calc(var(--logo-w)*95/164)]"
          />
        </Link>
        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(true)}
          className="mt-[clamp(22px,2.1355vw,41px)] flex items-center gap-[14px] text-[14px] leading-[1.35] text-cream uppercase transition-opacity hover:opacity-70 sm:mr-[4px]"
        >
          <MenuLines open={false} />
          Menu
        </button>
      </header>
      {/* Target of the layout's "Skip to main content" link: page content starts here */}
      <span id="main-content" tabIndex={-1} className="sr-only" />

      {mounted && createPortal(
      <div
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={!open}
        // Opening: visible straight away (only opacity fades) so the Close button can take focus at once.
        // Closing: fade, then hide. Was: transition-[opacity,visibility] duration-500 in both directions.
        className={`fixed inset-0 z-50 overflow-y-auto bg-night text-cream duration-500 ${
          open ? "visible opacity-100 transition-opacity" : "invisible opacity-0 transition-[opacity,visibility]"
        }`}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <Image
            src={img("hero-glow-right.svg")}
            alt=""
            width={1808}
            height={1680}
            // Was: "absolute top-[-550px] right-[-600px] h-[1680px] w-[1808px] max-w-none opacity-60"
          className="absolute top-[clamp(-550px,-28.6459vw,-275px)] right-[clamp(-600px,-31.25vw,-300px)] h-[clamp(840px,87.5vw,1680px)] w-[clamp(904px,94.1667vw,1808px)] max-w-none opacity-60"
          />
          <Image
            src={img("hero-leaves.svg")}
            alt=""
            width={1578}
            height={813}
            // Was: "absolute bottom-[-200px] left-[-300px] h-[813px] w-[1578px] max-w-none opacity-40"
          className="absolute bottom-[clamp(-200px,-10.4167vw,-100px)] left-[clamp(-300px,-15.625vw,-150px)] h-[clamp(406.5px,42.3438vw,813px)] w-[clamp(789px,82.1875vw,1578px)] max-w-none opacity-40"
          />
        </div>

        <div className="relative flex min-h-full flex-col px-[clamp(16px,2.9167vw,56px)] pt-(--header-pt) pb-[clamp(48px,3.3334vw,64px)]">
          <div className="flex items-start justify-between">
            <Link href="/" aria-label="Natural Wunderz home" onClick={() => setOpen(false)}>
              <Image
                src={img("logo.png")}
                alt="Natural Wunderz"
                width={164}
                height={95}
                className="h-auto w-(--logo-w) object-fill sm:h-[calc(var(--logo-w)*95/164)]"
              />
            </Link>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              className="mt-[clamp(22px,2.1355vw,41px)] flex items-center gap-[14px] text-[14px] leading-[1.35] uppercase transition-opacity hover:opacity-70 sm:mr-[4px]"
            >
              <MenuLines open />
              Close
            </button>
          </div>

          <div className="mt-[clamp(48px,4.1667vw,80px)] grid flex-1 gap-[clamp(64px,5vw,96px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] xl:px-[clamp(40px,3.6459vw,70px)]">
            <nav aria-label="Main">
              <ol className="flex flex-col">
                {mainNav.map((link, i) => {
                  const active = isActive(link.href);
                  return (
                    <li key={`${link.href}-${i}`} className="border-b border-white/10">
                      <Link
                        href={link.href}
                        {...(link.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`group flex items-baseline gap-[clamp(16px,1.25vw,24px)] py-3 font-valturin text-[clamp(2rem,4.2vw,4.375rem)] leading-[1] uppercase transition-colors sm:py-4 ${
                          active ? "text-mint" : "hover:text-mint"
                        }`}
                      >
                        <span className="w-8 font-gotham text-[14px] tracking-normal text-sage-pale">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="transition-transform duration-300 group-hover:translate-x-3">{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {/* Was: <div className="flex flex-col gap-[clamp(24px,2.0834vw,40px)] lg:justify-end lg:pb-4"> (sat at the bottom of the tall
                nav list, below the fold on laptop screens). QA: the contact details now come first: above the nav when stacked
                (order-first), and from lg pinned to the top of their column while the menu scrolls (sticky). */}
            <div className="order-first flex flex-col gap-[clamp(24px,2.0834vw,40px)] lg:sticky lg:top-(--header-pt) lg:order-none lg:col-start-2 lg:row-start-1 lg:self-start lg:pb-4">
              <p className="font-valturin text-[clamp(1.75rem,2.6vw,3rem)] leading-[1] uppercase">
                {menu.tagline}
              </p>
              <address className="flex flex-col gap-4 text-[clamp(16px,0.9375vw,18px)] not-italic">
                {/* Phone number removed from the site */}
                {/* <a href={`tel:${contact.phone}`} className="flex items-center gap-4 hover:text-mint">
                  <Image src={img("icon-phone.png")} alt="" width={24} height={24} className="size-6 brightness-0 invert" />
                  {contact.phone}
                </a> */}
                <a href={`mailto:${email}`} className="flex items-center gap-4 hover:text-mint">
                  <Image src={img("icon-mail.png")} alt="" width={24} height={24} className="size-6 brightness-0 invert" />
                  {email}
                </a>
              </address>
              <ul className="flex gap-[clamp(16px,1.25vw,24px)] text-[16px] capitalize">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-mint">
                      {s.icon && <Image src={s.icon} alt="" width={16} height={16} className="size-4 brightness-0 invert" />}
                      {s.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
              <div onClick={() => setOpen(false)}>
                <PillLink href={menu.button_href || "/contact"} tone="light">
                  {menu.button_label}
                </PillLink>
              </div>
            </div>
          </div>
        </div>
      </div>,
      document.body,
      )}
    </>
  );
}
