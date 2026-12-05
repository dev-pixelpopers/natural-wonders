"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { usePreloaderComplete } from "@/components/preloader/PreloaderGate";
import {
  CATEGORIES,
  OPEN_SETTINGS_EVENT,
  getConsent,
  hasConsent,
  hasGlobalPrivacyControl,
  saveConsent,
  subscribeConsent,
  type ConsentState,
  type OptionalCategory,
} from "@/lib/consent";

const noopSubscribe = () => () => {};

/** Current consent (null until the visitor has chosen). Re-renders when it changes. */
export function useConsent() {
  const consent = useSyncExternalStore<ConsentState | null>(subscribeConsent, getConsent, () => null);
  return { consent, decided: consent !== null, hasConsent };
}

/* Pill buttons in the style of PillLink (outlined, 30px radius, 15px type). Accept and
   Reject share one style on purpose: rejecting must be as easy and prominent as accepting. */
const pill =
  "inline-flex min-h-[48px] items-center justify-center rounded-[30px] border px-[clamp(20px,1.3021vw,25px)] py-[13px] text-[15px] leading-[1.21] whitespace-nowrap transition-colors duration-300";
const choiceDark = `${pill} border-cream bg-cream text-forest hover:border-mint hover:bg-mint`;
const outlineDark = `${pill} border-sage-line text-cream hover:border-cream`;
const choiceLight = `${pill} border-forest bg-forest text-cream hover:bg-night`;
const outlineLight = `${pill} border-forest text-forest hover:bg-forest/10`;

/**
 * Cookie banner + preferences dialog. Rendered once from the root layout.
 * Shows the banner until the visitor chooses; "Cookie settings" in the footer reopens the dialog.
 */
export function CookieConsent() {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const { decided, consent } = useConsent();
  const revealed = usePreloaderComplete();
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const open = () => setDialogOpen(true);
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  // Was: if (!mounted) return null; (the banner only appeared after hydration, so on phones it was the late LCP
  // element). It is rendered on the server now; until hydration `decided` reads false (server snapshot), and visitors
  // who already chose have it hidden by CSS from the first paint (data-consent-decided, see src/lib/consent.ts).
  // Was: const gpc = hasGlobalPrivacyControl();
  const gpc = mounted && hasGlobalPrivacyControl();
  const acceptAll = () => saveConsent({ analytics: true, marketing: true });
  const rejectAll = () => saveConsent({ analytics: false, marketing: false });

  return (
    <>
      {/* Wait for the preloader to lift so the banner isn't hidden behind it */}
      {!decided && revealed && !dialogOpen && (
        <section
          data-cookie-banner
          aria-labelledby="cookie-banner-title"
          className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-h-[calc(100dvh-24px)] max-w-[1180px] overflow-y-auto rounded-[24px] border border-white/15 bg-night px-[clamp(24px,2.0834vw,40px)] py-[clamp(24px,1.6667vw,32px)] text-cream shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:inset-x-6 sm:bottom-6"
        >
          <div className="flex flex-col gap-[clamp(24px,2.5vw,48px)] lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-[640px]">
              <h2 id="cookie-banner-title" className="font-valturin text-[clamp(1.5rem,2vw,2.125rem)] leading-[0.95] uppercase">
                Your privacy, your choice
              </h2>
              <p className="mt-3 text-[16px] leading-[1.5]">
                We use cookies that are necessary for the site to work. With your permission we’d also like to use
                analytics and marketing cookies. You can change your mind at any time from “Cookie Settings” in the
                footer.{" "}
                <Link href="/cookies" className="underline underline-offset-4 hover:text-mint">
                  Cookie Policy
                </Link>
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:shrink-0 lg:flex-nowrap">
              <button type="button" onClick={rejectAll} className={choiceDark}>
                Reject non-essential
              </button>
              <button type="button" onClick={acceptAll} className={choiceDark}>
                Accept all
              </button>
              <button type="button" onClick={() => setDialogOpen(true)} className={outlineDark}>
                Customise
              </button>
            </div>
          </div>
        </section>
      )}

      {dialogOpen && (
        <PreferencesDialog
          initial={{
            analytics: consent?.analytics ?? false,
            // With Global Privacy Control on, marketing starts off until the visitor opts in themselves.
            marketing: consent?.marketing ?? false,
          }}
          gpc={gpc}
          onSave={(choice) => {
            saveConsent(choice);
            setDialogOpen(false);
          }}
          onAcceptAll={() => {
            acceptAll();
            setDialogOpen(false);
          }}
          onRejectAll={() => {
            rejectAll();
            setDialogOpen(false);
          }}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </>
  );
}

function PreferencesDialog({
  initial,
  gpc,
  onSave,
  onAcceptAll,
  onRejectAll,
  onClose,
}: {
  initial: Record<OptionalCategory, boolean>;
  gpc: boolean;
  onSave: (choice: Record<OptionalCategory, boolean>) => void;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [choice, setChoice] = useState(initial);

  // Native modal <dialog>: traps focus, closes on Escape and makes the page behind inert.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const returnTo = document.activeElement as HTMLElement | null;
    dialog.showModal();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
      if (dialog.open) dialog.close();
      returnTo?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[720px] overflow-y-auto rounded-[33px] bg-sand p-0 text-forest backdrop:bg-night/70 backdrop:backdrop-blur-sm"
    >
      <div className="px-[clamp(24px,2.5vw,48px)] py-[clamp(32px,2.5vw,48px)]">
        <div className="flex items-start justify-between gap-[clamp(16px,1.25vw,24px)]">
          <h2 id={titleId} className="font-valturin text-[clamp(2rem,3vw,3rem)] leading-[0.95] uppercase">
            Cookie preferences
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="-mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-[clamp(20px,1.4584vw,28px)] leading-none hover:bg-forest/10"
            aria-label="Close cookie preferences"
          >
            <span aria-hidden>×</span>
          </button>
        </div>
        <p className="mt-4 text-[16px] leading-[1.55]">
          Choose which cookies we may use. Strictly necessary cookies are always on. Your choice is saved in a cookie on
          this device for 12 months. Read our{" "}
          <Link href="/cookies" className="underline underline-offset-4 hover:text-sage-ink" onClick={onClose}>
            Cookie Policy
          </Link>{" "}
          for details.
        </p>
        {gpc && (
          <p className="mt-4 rounded-[12px] bg-forest/10 px-4 py-3 text-[15px] leading-[1.5]">
            Your browser is sending a Global Privacy Control signal, so marketing cookies stay off unless you switch
            them on here.
          </p>
        )}

        <ul className="mt-[clamp(18px,1.6667vw,32px)] flex flex-col divide-y divide-forest/15 border-y border-forest/15">
          {CATEGORIES.map((cat) => {
            const id = `consent-${cat.id}`;
            const checked = cat.required ? true : choice[cat.id as OptionalCategory];
            return (
              <li key={cat.id} className="flex items-start justify-between gap-[clamp(16px,1.25vw,24px)] py-[clamp(16px,1.0417vw,20px)]">
                <div>
                  <label htmlFor={id} className="text-[clamp(16px,0.9375vw,18px)] font-medium">
                    {cat.label}
                  </label>
                  <p id={`${id}-desc`} className="mt-1 text-[15px] leading-[1.5] text-forest/85">
                    {cat.description}
                  </p>
                </div>
                <span className="relative mt-1 inline-flex shrink-0">
                  <input
                    id={id}
                    type="checkbox"
                    role="switch"
                    checked={checked}
                    disabled={cat.required}
                    aria-describedby={`${id}-desc`}
                    onChange={(e) => setChoice((c) => ({ ...c, [cat.id]: e.target.checked }))}
                    className="peer absolute inset-0 z-10 size-full cursor-pointer appearance-none rounded-full disabled:cursor-not-allowed"
                  />
                  <span
                    aria-hidden
                    className="flex h-[30px] w-[54px] items-center rounded-full border-2 border-forest bg-transparent p-[3px] transition-colors peer-checked:bg-forest peer-disabled:opacity-60 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest [&>span]:transition-transform peer-checked:[&>span]:translate-x-[24px] peer-checked:[&>span]:bg-mint forced-colors:peer-checked:[&>span]:bg-[Highlight]"
                  >
                    <span className="size-[20px] rounded-full bg-forest forced-colors:bg-[CanvasText]" />
                  </span>
                  <span className="sr-only">{cat.required ? "Always on" : null}</span>
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-[clamp(18px,1.6667vw,32px)] flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button type="button" onClick={onRejectAll} className={choiceLight}>
            Reject non-essential
          </button>
          <button type="button" onClick={onAcceptAll} className={choiceLight}>
            Accept all
          </button>
          <button type="button" onClick={() => onSave(choice)} className={outlineLight}>
            Save my choices
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Footer control that reopens the preferences dialog. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      className={className}
    >
      Cookie Settings
    </button>
  );
}
