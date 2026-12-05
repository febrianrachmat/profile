"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { onPreloaderClear } from "@/components/preloader/preloaderState";

/**
 * One controller for scroll-driven motion across the site. Server components
 * opt in with data attributes instead of shipping their own client code:
 *
 *   data-mask            container whose [data-mask-line] children rise into view
 *   data-reveal          fades and lifts in; data-reveal-delay="0.1" to offset
 *   data-stagger         children with data-reveal inside it are staggered
 *   data-parallax="8"    drifts by ±8% of its height while its parent scrolls past
 *
 * Above-the-fold headings use CSS entrance animations instead (see .enter-*),
 * so first paint never waits for hydration.
 */
export default function MotionController() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let ctx: gsap.Context | undefined;
    let id = 0;
    // On a first visit, wait for the preloader to dissolve so reveals that
    // start in view aren't spent underneath the overlay.
    const release = onPreloaderClear(() => {
    ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-mask]").forEach((el) => {
        const lines = el.querySelectorAll("[data-mask-line] > span");
        gsap.to(lines, {
          y: 0,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      const staggered = new Set<HTMLElement>();
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
        const items = gsap.utils.toArray<HTMLElement>(
          group.querySelectorAll("[data-reveal]"),
        );
        items.forEach((i) => staggered.add(i));
        gsap.to(items, {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: group, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        if (staggered.has(el)) return;
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: "expo.out",
          delay: Number(el.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amount = Number(el.dataset.parallax || 8);
        gsap.fromTo(
          el,
          { yPercent: -amount },
          {
            yPercent: amount,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    });

    // Images and fonts change layout after mount; re-measure once settled.
    const refresh = () => ScrollTrigger.refresh();
    id = window.setTimeout(refresh, 400);
    document.fonts?.ready.then(refresh).catch(() => {});
    });

    return () => {
      release();
      window.clearTimeout(id);
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
