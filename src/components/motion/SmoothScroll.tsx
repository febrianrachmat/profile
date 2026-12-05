"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { onPreloaderClear, readPreloaderState } from "@/components/preloader/preloaderState";

let lenis: Lenis | null = null;

export function getLenis() {
  return lenis;
}

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis
 * share one animation frame. Disabled for reduced motion and touch devices
 * (native momentum scrolling is better there).
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReducedMotion() || touch) return;

    const instance = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: true,
    });
    lenis = instance;

    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Hold the page still behind the first-visit preloader.
    if (readPreloaderState() === "show") instance.stop();
    const releasePreloader = onPreloaderClear(() => instance.start());

    return () => {
      releasePreloader();
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis = null;
    };
  }, []);

  // New page: start at the top without animating the jump.
  useEffect(() => {
    if (window.location.hash) return;
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
