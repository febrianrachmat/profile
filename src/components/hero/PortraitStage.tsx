"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { portrait } from "@/lib/site";
import type { ParticleQuality } from "./ParticlePortrait";
import { onPreloaderClear } from "@/components/preloader/preloaderState";

// three.js + R3F stay out of the initial bundle; they load after first paint.
const ParticlePortrait = dynamic(() => import("./ParticlePortrait"), { ssr: false });

/** How far the canvas extends past the frame (canvas size / frame size). */
const BLEED = { x: 1.6, y: 1.3 };

type Tier = "static" | ParticleQuality;

function detectTier(): Tier {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
  if (window.innerWidth < 768) return "static";
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return "static";
  } catch {
    return "static";
  }
  const desktop =
    window.innerWidth >= 1200 && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lowMemory =
    "deviceMemory" in navigator && (navigator as Navigator & { deviceMemory: number }).deviceMemory < 4;
  return desktop && !lowMemory ? "high" : "medium";
}

/** If WebGL fails at runtime, quietly keep the static portrait. */
class GLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function PortraitStage({ className = "" }: { className?: string }) {
  const [tier, setTier] = useState<Tier>("static");
  const [count, setCount] = useState<number | null>(null);
  const live = count !== null;

  useEffect(() => {
    const next = detectTier();
    if (next === "static") return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let cancelIdle = () => {};
    // Start only once the first-visit preloader is dissolving (so its
    // particles never share the GPU with this scene), then wait for idle
    // so the canvas never competes with LCP. The point cloud then
    // assembles as the hero is revealed.
    const release = onPreloaderClear(() => {
      if (w.requestIdleCallback) {
        const id = w.requestIdleCallback(() => setTier(next), { timeout: 1500 });
        cancelIdle = () => w.cancelIdleCallback?.(id);
      } else {
        const id = window.setTimeout(() => setTier(next), 400);
        cancelIdle = () => window.clearTimeout(id);
      }
    });
    return () => {
      release();
      cancelIdle();
    };
  }, []);

  return (
    <figure className={`relative ${className}`}>
      <div className="relative aspect-[4/5] w-full">
        {/* Static portrait: always rendered, it is the fallback and the base layer */}
        <div className="enter-clip absolute inset-0 overflow-hidden bg-night-2" style={{ ["--d" as string]: 0.3 }}>
          <Image
            src={portrait.src}
            alt={portrait.alt}
            fill
            priority
            unoptimized={portrait.src.endsWith(".svg")}
            sizes="(min-width: 768px) 40vw, 80vw"
            className={`object-cover transition-[opacity,filter] duration-[1600ms] ease-expo [filter:contrast(1.03)] ${
              live ? "opacity-90" : "opacity-100"
            }`}
          />
          {/* photo keeps its natural colour; only the bottom edge fades into the page */}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-transparent" />
          {/* point-matrix texture: the static stand-in for the particle field */}
          <div
            aria-hidden
            className={`dot-matrix absolute inset-0 mix-blend-overlay transition-opacity duration-1000 ${
              live ? "opacity-0" : "opacity-35"
            }`}
          />
        </div>

        {tier !== "static" && (
          <div
            className="pointer-events-none absolute"
            style={{
              left: `${(-(BLEED.x - 1) / 2) * 100}%`,
              right: `${(-(BLEED.x - 1) / 2) * 100}%`,
              top: `${(-(BLEED.y - 1) / 2) * 100}%`,
              bottom: `${(-(BLEED.y - 1) / 2) * 100}%`,
            }}
          >
            <GLBoundary>
              <ParticlePortrait src={portrait.src} quality={tier} bleed={BLEED} onReady={setCount} />
            </GLBoundary>
          </div>
        )}

        {/* Frame furniture */}
        <span aria-hidden className="absolute -left-2 -top-2 h-4 w-4 border-l border-t border-glow/50" />
        <span aria-hidden className="absolute -right-2 -top-2 h-4 w-4 border-r border-t border-glow/50" />
        <span aria-hidden className="absolute -bottom-2 -left-2 h-4 w-4 border-b border-l border-glow/50" />
        <span aria-hidden className="absolute -bottom-2 -right-2 h-4 w-4 border-b border-r border-glow/50" />

        {portrait.isPlaceholder && (
          <span className="absolute right-3 top-3 rounded-full border border-glow/40 bg-night/80 px-2.5 py-1 font-display text-[0.6rem] uppercase tracking-[0.16em] text-glow">
            Placeholder
          </span>
        )}
      </div>

      <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 label">
        <span className="whitespace-nowrap">Fig. 01 — R. Febrian</span>
        <span className="whitespace-nowrap tabular-nums text-glow" aria-live="off">
          {live ? `Point cloud · ${count.toLocaleString("en-US")} pts` : "Point cloud · static"}
        </span>
      </figcaption>
    </figure>
  );
}
