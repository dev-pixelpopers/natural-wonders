"use client";

import { createContext, useCallback, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import { PRELOADER_SEEN_KEY } from "@/lib/preloader";
import Preloader from "./Preloader";

const PreloaderContext = createContext(false);

/** The "seen" flag is set once before hydration and never changes, so there is nothing to subscribe to. */
const noSubscribe = () => () => {};

/**
 * `true` once the preloader's curtain starts lifting (and from then on), so page
 * entrance animations can play as the page is uncovered instead of behind the cover.
 */
export const usePreloaderComplete = () => useContext(PreloaderContext);

/**
 * Covers the page with the preloader on the initial (full) page load, then unmounts it.
 * Lives in the root layout, so client-side navigations between pages don't replay it.
 * Plays once per browser visit (sessionStorage): reloads and links opened in the same tab skip it.
 */
export default function PreloaderGate({ children }: { children: ReactNode }) {
  // Already played this visit (flag set by PRELOADER_SEEN_SCRIPT): uncover straight away.
  // Server render and hydration read false (cover in the HTML, hidden by CSS), then the client reads the flag.
  const seen = useSyncExternalStore(
    noSubscribe,
    () => document.documentElement.hasAttribute("data-preloader-seen"),
    () => false,
  );
  // Was: const [revealed, setRevealed] = useState(false); const [complete, setComplete] = useState(false);
  const [revealedState, setRevealed] = useState(false);
  const [completeState, setComplete] = useState(false);
  const revealed = revealedState || seen;
  const complete = completeState || seen;
  const handleReveal = useCallback(() => setRevealed(true), []);
  const handleComplete = useCallback(() => {
    setRevealed(true);
    setComplete(true);
    try {
      sessionStorage.setItem(PRELOADER_SEEN_KEY, "1");
    } catch {
      // Storage blocked (private mode etc.): the preloader just plays again next load.
    }
  }, []);

  return (
    <PreloaderContext value={revealed}>
      {/* While the cover is up, the page behind it can't be tabbed into or read out (display: contents keeps layout unchanged) */}
      <div inert={!revealed} className="contents">
        {children}
      </div>
      {!complete && <Preloader onReveal={handleReveal} onComplete={handleComplete} />}
    </PreloaderContext>
  );
}
