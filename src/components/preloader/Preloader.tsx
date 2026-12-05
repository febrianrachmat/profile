"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { logo } from "@/lib/site";
import OrbitalRings from "./OrbitalRings";
import ParticleField, { type FieldControls } from "./ParticleField";
import { readPreloaderState, setPreloaderState, usePreloaderState } from "./preloaderState";
import { trackReadiness } from "./readiness";

const INNER_ARC = 2 * Math.PI * 118; // matches the progress ring in OrbitalRings
const COUNT_DELAY = 650; // ms: counter starts once the logo has landed
const MIN_COUNT = 1500; // ms: shortest 0 → 100 run, so the count is legible

/**
 * RF. — The Digital Entrance.
 *
 * Shown once per tab session (sessionStorage). The server always renders this
 * markup; CSS keeps it hidden unless the pre-paint head script marked the
 * session as new, so there is no hydration mismatch and no flash on return.
 *
 * Sequence: logo lands → rings draw in and start orbiting → particles gather
 * into waves → counter runs against real readiness → at 100 the rings
 * accelerate, particles disperse outward, the navy dissolves, and the page's
 * own entrance animations (held until now) play underneath.
 */
export default function Preloader() {
  const state = usePreloaderState();
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const fx = useRef<FieldControls>({ formation: 0, energy: 0, dissolve: 0 });

  useEffect(() => {
    if (readPreloaderState() !== "show" || !root.current) return;

    const reduced = prefersReducedMotion();
    const readiness = trackReadiness();
    const q = gsap.utils.selector(root);
    const el = root.current;
    const arc = el.querySelector<SVGCircleElement>("[data-pl-progress]");
    const light = el.querySelector<HTMLElement>("[data-pl-light]");
    let spins: gsap.core.Tween[] = [];
    let lastValue = -1;
    let exiting = false;

    const render = (p: number) => {
      const value = Math.round(p * 100);
      if (value !== lastValue && counter.current) {
        counter.current.textContent = String(value).padStart(3, "0");
        lastValue = value;
      }
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (arc) arc.style.strokeDashoffset = String(INNER_ARC * (1 - p));
      if (light) light.style.opacity = String(0.2 + p * 0.8);
      fx.current.energy = p;
    };

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(q("[data-pl-ring], [data-pl-meta]"), { opacity: 1 });
        return;
      }

      // Pin every ring transform to the SVG centre once, before any tween.
      // (Passing svgOrigin inside a scaling fromTo leaves a residual offset.)
      gsap.set(q("[data-pl-ring], [data-pl-spin]"), { svgOrigin: "300 300" });

      // Phase 1–3 (the logo's own entrance is CSS, so it starts on first
      // paint): rings in sequence, footer details, particle formation
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo(
          q("[data-pl-ring]"),
          { opacity: 0, scale: 0.7 },
          { opacity: 1, scale: 1, duration: 1.4, stagger: 0.14 },
          0.25,
        )
        .fromTo(q("[data-pl-meta]"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.45)
        .to(fx.current, { formation: 1, duration: 2, ease: "power2.out" }, 0.7);

      // Phase 2: continuous orbits at their own speeds
      spins = Array.from(el.querySelectorAll<SVGGElement>("[data-pl-spin]")).map((ring) => {
        const seconds = Number(ring.dataset.plSpin);
        return gsap.to(ring, {
          rotation: seconds > 0 ? 360 : -360,
          duration: Math.abs(seconds),
          ease: "none",
          repeat: -1,
        });
      });
    }, root);

    const finish = () => setPreloaderState("seen");

    // Phase 5: particle dissolve into the page
    const exit = () => {
      if (reduced) {
        gsap.to(root.current, {
          opacity: 0,
          duration: 0.45,
          ease: "power1.out",
          onStart: () => setPreloaderState("leaving"),
          onComplete: finish,
        });
        return;
      }
      gsap
        .timeline({ onComplete: finish })
        .to(spins, { timeScale: 3.2, duration: 1.2, ease: "power2.in" }, 0.25)
        .to(q("[data-pl-meta]"), { opacity: 0, y: -10, duration: 0.6, stagger: 0.04, ease: "power2.in" }, 0.2)
        .to(fx.current, { dissolve: 1, duration: 1.6, ease: "power2.in" }, 0.35)
        .to(
          q("[data-pl-ring]"),
          { opacity: 0, scale: 1.7, duration: 1.2, stagger: 0.06, ease: "expo.in" },
          0.3,
        )
        .to(q("[data-pl-logo]"), { opacity: 0, scale: 1.12, duration: 0.9, ease: "expo.in" }, 0.45)
        .to(light ?? {}, { opacity: 0, scale: 2.2, duration: 1.2, ease: "power2.in" }, 0.35)
        // the page's held entrances start as the navy begins to clear
        .add(() => setPreloaderState("leaving"), 0.6)
        .to(q("[data-pl-bg]"), { opacity: 0, duration: 1, ease: "power2.inOut" }, 0.7)
        .to(root.current, { opacity: 0, duration: 0.4, ease: "power1.out" }, 1.6);
    };

    // Phase 4: the counter. It follows real readiness, never runs ahead of it,
    // and is only paced by a minimum duration so it stays readable.
    const start = performance.now() + (reduced ? 0 : COUNT_DELAY);
    let shown = 0;
    const tick = () => {
      const now = performance.now();
      const gate = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / MIN_COUNT));
      let target: number;
      if (readiness.ready()) {
        target = 1;
      } else {
        // Ease toward the next milestone so the count keeps moving, but stay
        // short of 100 until every task has actually completed.
        const real = readiness.progress();
        const creep = (1 - real) * 0.6 * (1 - Math.exp(-(now - readiness.lastChange()) / 1500));
        target = Math.min(0.99, real + creep);
      }
      target = Math.min(target, gate);
      shown = reduced ? target : shown + (target - shown) * (1 - Math.pow(0.88, gsap.ticker.deltaRatio()));
      if (target === 1 && shown > 0.996) shown = 1;
      render(shown);

      if (shown === 1 && !exiting) {
        exiting = true;
        gsap.ticker.remove(tick);
        ctx.add(exit); // keep exit tweens inside the context for cleanup
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      readiness.dispose();
      ctx.revert();
    };
  }, []);

  if (state === "seen") return null;

  return (
    <div
      id="rf-preloader"
      ref={root}
      aria-hidden
      className="fixed inset-0 z-[120] flex-col overflow-hidden text-ink"
    >
      <div data-pl-bg="" className="absolute inset-0 bg-night" />
      <div
        data-pl-light=""
        className="pointer-events-none absolute inset-0 m-auto h-[75vmin] w-[75vmin] rounded-full bg-[radial-gradient(closest-side,rgb(var(--c-volt)/0.2),rgb(var(--c-night-2)/0.4)_55%,transparent_75%)] opacity-20"
      />
      <ParticleField controls={fx} />

      {/* Top line */}
      <div className="shell relative flex items-center justify-between pt-6" data-pl-meta="">
        <span className="label">
          <span className="text-ink">RF.</span> — The digital entrance
        </span>
        <span className="label hidden sm:block">
          Portfolio <span className="text-glow">/</span> 2026
        </span>
      </div>

      {/* Logo + orbits */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        <div className="relative aspect-square w-[min(88vw,58vh)]">
          <OrbitalRings className="absolute inset-0 h-full w-full" />
          <div data-pl-logo="" className="absolute inset-0 flex items-center justify-center">
            <span className="flex items-end gap-2">
              <Image
                src={logo.src}
                width={logo.width}
                height={logo.height}
                alt=""
                priority
                className="h-[clamp(3.25rem,10vmin,5.75rem)] w-auto drop-shadow-[0_0_22px_rgb(40_100_255/0.45)]"
              />
              <span className="mb-[0.35rem] h-2.5 w-2.5 rounded-full bg-volt shadow-[0_0_14px_rgb(40_100_255)]" />
            </span>
          </div>
        </div>
      </div>

      {/* Counter + progress */}
      <div className="shell relative grid items-end gap-5 pb-5 md:grid-cols-2 md:pb-7">
        <div data-pl-meta="" className="order-2 md:order-1">
          <p className="label text-ink">Initializing experience</p>
          <div className="relative mt-4 h-px w-full max-w-sm overflow-hidden bg-glow/15">
            <div
              ref={bar}
              className="absolute inset-0 origin-left bg-volt shadow-[0_0_10px_rgb(40_100_255)]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
        <p
          data-pl-meta=""
          className="order-1 font-display text-[clamp(4rem,13vw,9.5rem)] font-medium leading-[0.8] tracking-[-0.05em] tabular-nums md:order-2 md:text-right"
        >
          <span ref={counter}>000</span>
          <span className="text-volt">%</span>
        </p>
      </div>

      {/* Footer */}
      <div
        data-pl-meta=""
        className="shell relative flex items-center justify-center gap-4 border-t border-line py-4 sm:gap-6"
      >
        <span className="label text-ink">Rachmat Febrian</span>
        <span className="label text-volt">{"///"}</span>
        <span className="label">Creative Developer</span>
      </div>
    </div>
  );
}
