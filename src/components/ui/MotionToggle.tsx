"use client";

import { useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** True when the visitor's device asks for less motion ("reduce motion" setting). */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

/**
 * Pause / play control for anything that moves on its own (WCAG 2.2.2).
 * Invisible to mouse and touch users; screen readers always find it and it
 * appears when reached with the Tab key (styles: `.motion-toggle` in globals.css).
 * Place it inside a `relative` element, before the moving content.
 */
export function MotionToggle({
  paused,
  onToggle,
  label,
}: {
  paused: boolean;
  onToggle: () => void;
  /** What moves, e.g. "capability slider" */
  label: string;
}) {
  return (
    <button type="button" onClick={onToggle} className="motion-toggle">
      <span aria-hidden className="text-[11px] leading-none">
        {paused ? "▶" : "❚❚"}
      </span>
      {paused ? `Play ${label}` : `Pause ${label}`}
    </button>
  );
}
