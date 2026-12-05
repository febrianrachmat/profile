"use client";

import { useRef, useState } from "react";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

// The first render is the initial page load: no curtain, so the hero paints
// immediately. Every later mount of this template is a client navigation.
let isFirstMount = true;

/**
 * Page transition. Templates remount on navigation, so this runs as the new
 * page enters: a navy panel lifts away while the content settles. Navigation
 * itself is never delayed.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  // Read once per mount (stable across Strict Mode's double effect run).
  const [initialLoad] = useState(() => isFirstMount);

  useIsoLayoutEffect(() => {
    if (initialLoad) {
      isFirstMount = false;
      return;
    }
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .set(panel.current, { display: "block", yPercent: 0 })
        .to(panel.current, {
          yPercent: -100,
          duration: 0.9,
          ease: "expo.inOut",
        })
        .from(
          content.current,
          { y: 40, duration: 1.1, ease: "expo.out", clearProps: "transform" },
          0.25,
        )
        .set(panel.current, { display: "none" });
    });
    return () => ctx.revert();
  }, [initialLoad]);

  return (
    <>
      <div
        ref={panel}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[70] hidden bg-night-2"
      >
        <div className="absolute inset-x-0 bottom-0 h-px bg-volt" />
      </div>
      <div ref={content}>{children}</div>
    </>
  );
}
