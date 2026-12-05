"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { samplePortrait, type PortraitCloud } from "./sampler";
import { vertexShader, fragmentShader } from "./shaders";

export type ParticleQuality = "high" | "medium";

const QUALITY = {
  high: { cols: 180, portraitPoints: 15000, haloPoints: 2600, dpr: [1, 1.75] as [number, number] },
  medium: { cols: 120, portraitPoints: 6500, haloPoints: 1100, dpr: [1, 1.25] as [number, number] },
};

type Bleed = { x: number; y: number };

type FieldProps = {
  cloud: PortraitCloud;
  bleed: Bleed;
  wrap: React.RefObject<HTMLDivElement | null>;
};

function Field({ cloud, bleed, wrap }: FieldProps) {
  const points = useRef<THREE.Points>(null);
  const { viewport, size, gl } = useThree();

  // Pointer state lives in refs: it changes every frame and must not re-render.
  const pointer = useRef({ world: new THREE.Vector2(99, 99), inside: 0, nx: 0, ny: 0 });
  const vp = useRef({ w: 1, h: 1 });

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(cloud.positions, 3));
    g.setAttribute("aScatter", new THREE.BufferAttribute(cloud.scatter, 3));
    g.setAttribute("aData", new THREE.BufferAttribute(cloud.data, 4));
    return g;
  }, [cloud]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uIntro: { value: 0 },
          uPointer: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: 12 },
          uMouse: { value: new THREE.Vector2(99, 99) },
          uScale: { value: new THREE.Vector2(1, 1) },
          uColorA: { value: new THREE.Color("#2864FF") },
          uColorB: { value: new THREE.Color("#A8C7FF") },
          uColorC: { value: new THREE.Color("#F5F7FC") },
        },
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      const p = pointer.current;
      p.world.set((nx * vp.current.w) / 2, (ny * vp.current.h) / 2);
      // Only interact when the pointer is over the portrait area itself
      p.inside = Math.abs(nx) < 0.85 && Math.abs(ny) < 0.95 ? 1 : 0;
      p.nx = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      p.ny = THREE.MathUtils.clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    const onLeave = () => {
      pointer.current.inside = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [wrap]);

  useFrame((_, delta) => {
    if (!points.current) return;
    // Uniforms are mutated through the scene object, never the memoized value.
    const u = (points.current.material as THREE.ShaderMaterial).uniforms;
    const dt = Math.min(delta, 1 / 20);
    const p = pointer.current;
    vp.current.w = viewport.width;
    vp.current.h = viewport.height;

    u.uTime.value += dt;
    u.uIntro.value = Math.min(1, u.uIntro.value + dt / 2.6);
    u.uScale.value.set(viewport.width / bleed.x, viewport.height / bleed.y);
    u.uPixelRatio.value = gl.getPixelRatio();
    u.uSize.value = size.height / 68;

    // Smooth the pointer so the field responds like a fluid, not a cursor
    (u.uMouse.value as THREE.Vector2).lerp(p.world, 1 - Math.pow(0.0015, dt));
    u.uPointer.value = THREE.MathUtils.damp(u.uPointer.value, p.inside, 4, dt);

    // Depth parallax: the whole cloud turns gently toward the pointer
    const rot = points.current.rotation;
    rot.y = THREE.MathUtils.damp(rot.y, p.nx * 0.22, 2.5, dt);
    rot.x = THREE.MathUtils.damp(rot.x, p.ny * 0.1, 2.5, dt);
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />;
}

/**
 * WebGL point-cloud portrait. Sized by its parent; the portrait frame sits in
 * the middle at 1/bleed of the canvas, so particles can spill past its edges.
 */
export default function ParticlePortrait({
  src,
  quality,
  bleed,
  onReady,
}: {
  src: string;
  quality: ParticleQuality;
  bleed: Bleed;
  onReady?: (count: number) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [cloud, setCloud] = useState<PortraitCloud | null>(null);
  const [active, setActive] = useState(true);
  const q = QUALITY[quality];

  useEffect(() => {
    let alive = true;
    samplePortrait(src, {
      cols: q.cols,
      aspect: 4 / 5,
      portraitPoints: q.portraitPoints,
      haloPoints: q.haloPoints,
    })
      .then((c) => {
        if (alive) setCloud(c);
      })
      .catch(() => {
        /* Image failed to decode: the static portrait stays in place. */
      });
    return () => {
      alive = false;
    };
  }, [src, q.cols, q.portraitPoints, q.haloPoints]);

  // Stop rendering when off screen or when the tab is hidden.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let visible = true;
    const sync = () => setActive(visible && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      {cloud && (
        <Canvas
          dpr={q.dpr}
          frameloop={active ? "always" : "never"}
          camera={{ position: [0, 0, 6], fov: 35, near: 0.1, far: 50 }}
          gl={{ alpha: true, antialias: false, powerPreference: "high-performance", stencil: false, depth: false }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            onReady?.(cloud.count);
          }}
        >
          <Field cloud={cloud} bleed={bleed} wrap={wrap} />
        </Canvas>
      )}
    </div>
  );
}
