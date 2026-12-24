"use client";

import { m, useScroll } from "motion/react";
import { useRef, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Reduced-motion setting that is `false` during hydration, then corrects itself. The scenes render different
 * markup for it, so motion's own hook (right from the first client render) would cause a mismatch.
 */
export function useReduced() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}

/** How far down the screen the current has reached, as a share of its height. Shared so stacked runs line up. */
export const CABLE_LINE = 0.7;

/** A straight, vertical stretch of the cable. Current runs down it with the scroll once `powered`. */
export function CableRun({ powered, className = "" }: { powered: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${CABLE_LINE}`, `end ${CABLE_LINE}`] });
  return (
    <span ref={ref} aria-hidden className={`pointer-events-none absolute w-[3px] bg-zinc-800 ${className}`}>
      <m.span
        style={{ scaleY: reduced ? 1 : scrollYProgress }}
        className={`absolute inset-0 origin-top bg-lime shadow-[0_0_14px_rgba(198,255,58,0.55)] transition-opacity duration-700 ${
          powered ? "opacity-100" : "opacity-0"
        }`}
      />
    </span>
  );
}
