"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/useMediaQuery";

export type ArchiveItem = {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  categoryLabel: string;
  tech: string[];
  year: string;
  cover: string;
  hasCaseStudy: boolean;
};

type Props = {
  items: ArchiveItem[];
  categories: { id: string; label: string }[];
};

/**
 * Filterable project index. On desktop, a large preview follows the pointer
 * over the list; on touch devices each row carries its own thumbnail.
 */
export default function WorkArchive({ items, categories }: Props) {
  const [filter, setFilter] = useState<string>("all");
  const [hovered, setHovered] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine) and (min-width: 768px)");

  const visible = filter === "all" ? items : items.filter((i) => i.category === filter);
  const counts = Object.fromEntries(
    categories.map((c) => [c.id, items.filter((i) => i.category === c.id).length]),
  );

  // Rows settle in when the filter changes (not on first render)
  const lastFilter = useRef(filter);
  useEffect(() => {
    if (lastFilter.current === filter) return;
    lastFilter.current = filter;
    if (!list.current || prefersReducedMotion()) return;
    const rows = list.current.querySelectorAll("li");
    const tween = gsap.fromTo(
      rows,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.05, clearProps: "transform,opacity" },
    );
    return () => {
      tween.kill();
    };
  }, [filter]);

  // Pointer-following preview
  useEffect(() => {
    const el = preview.current;
    if (!canHover || !el) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [canHover]);

  const filters = [{ id: "all", label: "All", count: items.length }, ...categories.map((c) => ({ ...c, count: counts[c.id] }))];

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-4 py-2 font-display text-[0.78rem] uppercase tracking-[0.12em] transition-colors duration-300 ${
              filter === f.id
                ? "border-volt bg-volt text-ink"
                : "border-line-strong text-ink-muted hover:border-glow hover:text-ink"
            }`}
          >
            {f.label} <sup className="tabular-nums">{String(f.count).padStart(2, "0")}</sup>
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} project{visible.length === 1 ? "" : "s"}
      </p>

      <div className="mt-10 hidden grid-cols-[4rem_1fr_12rem_14rem_4rem] gap-6 border-b border-line pb-4 md:grid">
        <span className="label">No.</span>
        <span className="label">Project</span>
        <span className="label">Discipline</span>
        <span className="label">Stack</span>
        <span className="label text-right">Year</span>
      </div>

      <ol ref={list} onPointerLeave={() => setHovered(null)}>
        {visible.map((item) => (
          <li key={item.slug} className="border-b border-line">
            <Link
              href={`/work/${item.slug}`}
              onPointerEnter={() => setHovered(item.slug)}
              onFocus={() => setHovered(item.slug)}
              onBlur={() => setHovered(null)}
              data-cursor={canHover ? "Open" : undefined}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 py-7 md:grid-cols-[4rem_1fr_12rem_14rem_4rem] md:py-9"
            >
              <span className="label-index hidden md:block">{item.index}</span>
              <span className="min-w-0">
                <span className="block font-display text-[clamp(1.9rem,4.4vw,4rem)] font-medium uppercase leading-[0.95] tracking-[-0.04em] text-ink transition-[color,transform] duration-600 ease-expo group-hover:translate-x-3 group-hover:text-glow">
                  {item.title}
                </span>
                <span className="mt-2 block text-sm">{item.subtitle}</span>
              </span>
              <span className="label hidden md:block">
                {item.categoryLabel}
                {item.hasCaseStudy && <span className="mt-1.5 block text-glow">Case study</span>}
              </span>
              <span className="hidden text-sm leading-relaxed md:block">{item.tech.slice(0, 3).join(", ")}</span>
              <span className="label hidden text-right tabular-nums md:block">{item.year}</span>

              {/* Touch: inline thumbnail */}
              <span className="relative col-span-full block aspect-[16/10] overflow-hidden bg-night-2 md:hidden">
                <Image src={item.cover} alt="" fill sizes="100vw" className="object-cover object-top" />
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {canHover && (
        <div
          ref={preview}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-30 hidden md:block"
        >
          <div
            className={`relative -ml-[13vw] -mt-[8vw] aspect-[16/10] w-[26vw] overflow-hidden bg-night-2 transition-[opacity,transform] duration-600 ease-expo ${
              hovered ? "scale-100 opacity-100" : "scale-90 opacity-0"
            }`}
          >
            {items.map((item) => (
              <Image
                key={item.slug}
                src={item.cover}
                alt=""
                fill
                sizes="26vw"
                className={`object-cover object-top transition-opacity duration-500 ${
                  hovered === item.slug ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
