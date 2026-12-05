"use client";

import { useEffect, useRef } from "react";

/** Values the preloader timeline tweens; read every frame, never re-rendered. */
export type FieldControls = {
  /** 0 → 1: particles gather from the dark into their orbits */
  formation: number;
  /** 0 → 1: brightness and speed follow loading progress */
  energy: number;
  /** 0 → 1: orbits expand outward and fade */
  dissolve: number;
};

/**
 * Orbital particle waves drawn on a single Canvas 2D layer.
 *
 * Canvas instead of WebGL on purpose: the preloader must paint on the first
 * frame, and three.js would have to download before it could draw anything.
 * A few thousand additive-blended points is well within 2D canvas budgets.
 *
 * Each particle rides one of four tilted elliptical orbits (an implied 3D
 * ring seen at an angle). Its radius is modulated by two sine waves so the
 * bands ripple; depth (front/back of the ring) drives size and brightness.
 */
const BANDS = [
  { r: 0.22, squash: 0.36, tilt: -0.34, speed: 0.24, amp: 0.05, k: 3 },
  { r: 0.3, squash: 0.28, tilt: 0.2, speed: -0.17, amp: 0.07, k: 5 },
  { r: 0.38, squash: 0.44, tilt: -0.08, speed: 0.12, amp: 0.045, k: 2 },
  { r: 0.48, squash: 0.22, tilt: 0.44, speed: -0.08, amp: 0.09, k: 4 },
];

const COUNTS = { desktop: 1600, tablet: 850, mobile: 420 };

export default function ParticleField({
  controls,
}: {
  controls: React.RefObject<FieldControls>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return; // no canvas: rings and counter still carry the screen

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const vw = window.innerWidth;
    const tier = vw < 768 ? "mobile" : vw < 1200 || !finePointer ? "tablet" : "desktop";
    const count = COUNTS[tier];
    const dpr = Math.min(window.devicePixelRatio || 1, tier === "desktop" ? 1.75 : 1.25);

    // Struct-of-arrays: no per-frame allocation
    const band = new Uint8Array(count);
    const theta = new Float32Array(count);
    const rnd = new Float32Array(count);
    const scatterA = new Float32Array(count);
    const scatterD = new Float32Array(count);
    const size = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      band[i] = Math.floor(Math.random() * BANDS.length);
      theta[i] = Math.random() * Math.PI * 2;
      rnd[i] = Math.random();
      scatterA[i] = Math.random() * Math.PI * 2;
      scatterD[i] = 0.6 + Math.random() * 0.9;
      size[i] = 0.8 + Math.random() * 1.6;
    }
    // First 70% electric blue, the rest highlight blue (one fillStyle per group)
    const split = Math.floor(count * 0.7);

    let W = 0;
    let H = 0;
    let unit = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      unit = Math.min(W, H * 1.15);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
    };
    resize();

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -9999, py: -9999, active: false };
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / W) * 2 - 1;
      pointer.ty = (e.clientY / H) * 2 - 1;
      pointer.px = e.clientX;
      pointer.py = e.clientY;
      pointer.active = true;
    };

    let raf = 0;
    let running = true;
    let time = 0;
    let prev = performance.now();
    const repelR = tier === "mobile" ? 0 : 110;
    const repelR2 = repelR * repelR;

    const frame = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - prev) / 1000, 1 / 20);
      prev = now;
      const { formation, energy, dissolve } = controls.current;
      time += dt * (1 + energy * 0.6 + dissolve * 2.5);

      pointer.x += (pointer.tx - pointer.x) * (1 - Math.pow(0.02, dt));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.pow(0.02, dt));
      const cx = W / 2 + pointer.x * 22;
      const cy = H / 2 + pointer.y * 14;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < count; i++) {
        if (i === 0) ctx.fillStyle = "rgb(40,100,255)";
        else if (i === split) ctx.fillStyle = "rgb(168,199,255)";

        const b = BANDS[band[i]];
        const r0 = rnd[i];
        const th = theta[i] + time * b.speed;
        const wave =
          Math.sin(th * b.k + time * 1.1 + r0 * 6.283) * b.amp +
          Math.sin(th * 7 + time * 0.7 + r0 * 20) * 0.012;
        const radius = unit * b.r * (1 + wave) * (1 + dissolve * (1.1 + r0 * 2.6));

        const ex = Math.cos(th) * radius;
        const ey = Math.sin(th) * radius * b.squash;
        const ct = Math.cos(b.tilt);
        const st = Math.sin(b.tilt);
        let x = ex * ct - ey * st;
        let y = ex * st + ey * ct;

        // Formation: ease in from a scattered position, staggered per particle
        const f = Math.min(1, Math.max(0, formation * 1.6 - r0 * 0.6));
        const e = 1 - Math.pow(1 - f, 3);
        const sx = Math.cos(scatterA[i]) * scatterD[i] * unit;
        const sy = Math.sin(scatterA[i]) * scatterD[i] * unit;
        x = cx + sx + (x - sx) * e;
        y = cy + sy + (y - sy) * e;

        if (repelR2 && pointer.active) {
          const dx = x - pointer.px;
          const dy = y - pointer.py;
          const d2 = dx * dx + dy * dy;
          if (d2 < repelR2) {
            const d = Math.sqrt(d2) + 0.001;
            const push = (1 - d2 / repelR2) * 26;
            x += (dx / d) * push;
            y += (dy / d) * push;
          }
        }

        const depth = Math.sin(th) * 0.5 + 0.5; // 1 = front of the ring
        const scale = 0.55 + depth * 0.45;
        const alpha = (0.12 + 0.6 * scale * (0.55 + energy * 0.45)) * e * (1 - dissolve);
        if (alpha <= 0.004) continue;
        const s = size[i] * scale * (1 + energy * 0.2);
        ctx.globalAlpha = alpha;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;

      if (dissolve >= 1) {
        running = false; // fully dispersed: stop drawing
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else if (running) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    if (finePointer) window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.width = 0; // release the backing store
      canvas.height = 0;
    };
  }, [controls]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0" />;
}
