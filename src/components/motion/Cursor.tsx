"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, hasFinePointer, prefersReducedMotion } from "@/lib/gsap";

/**
 * A quiet follower ring that sits alongside the native cursor (which stays
 * visible for usability). It tightens over links and opens into a labelled
 * disc over elements marked data-cursor="Label".
 * Desktop only: never rendered on touch or with reduced motion.
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const ring = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const update = () => setEnabled(hasFinePointer() && !prefersReducedMotion());
    update();
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // A new page can unmount the element we were hovering without a mouseout,
  // so reset on navigation (state adjusted during render, DOM in an effect).
  const [labelPath, setLabelPath] = useState(pathname);
  if (labelPath !== pathname) {
    setLabelPath(pathname);
    setLabel(null);
  }
  useEffect(() => {
    if (ring.current) ring.current.dataset.state = "idle";
  }, [pathname]);

  useEffect(() => {
    if (!enabled || !ring.current) return;
    const el = ring.current;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    let shown = false;

    const move = (e: PointerEvent) => {
      if (!shown) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { autoAlpha: 1, duration: 0.3 });
        shown = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const over = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      const interactive = target?.closest("a, button, [role='button'], input, textarea, select");
      setLabel(labelled?.dataset.cursor ?? null);
      el.dataset.state = labelled ? "label" : interactive ? "link" : "idle";
    };

    const leave = () => {
      gsap.to(el, { autoAlpha: 0, duration: 0.3 });
      shown = false;
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ring}
      aria-hidden
      data-state="idle"
      className="cursor-ring pointer-events-none fixed left-0 top-0 z-[100] opacity-0"
    >
      <div className="cursor-ring__shape flex items-center justify-center">
        <span className="cursor-ring__label font-display text-[0.68rem] font-medium uppercase tracking-[0.16em] text-ink">
          {label}
        </span>
      </div>
    </div>
  );
}
