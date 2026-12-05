import Link from "next/link";
import Magnetic from "@/components/motion/Magnetic";
import PortraitStage from "@/components/hero/PortraitStage";
import LocalTime from "@/components/layout/LocalTime";
import { location } from "@/lib/site";

const d = (s: number) => ({ ["--d" as string]: s });

export default function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden pt-[var(--nav-h)]"
    >
      {/* Ambient light: one soft source behind the portrait, nothing else */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[20vw] top-[-10vh] -z-10 h-[90vmax] w-[90vmax] rounded-full bg-[radial-gradient(closest-side,rgb(var(--c-volt)/0.16),rgb(var(--c-night-2)/0.35)_45%,transparent_72%)]"
      />
      {/* Column hairlines */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden md:block">
        <div className="shell grid-12 h-full">
          {[1, 5, 9].map((c) => (
            <span
              key={c}
              className="h-full border-l border-glow/[0.05]"
              style={{ gridColumnStart: c, gridRowStart: 1 }}
            />
          ))}
          <span
            className="h-full border-r border-glow/[0.05]"
            style={{ gridColumnStart: 12, gridRowStart: 1 }}
          />
        </div>
      </div>

      <div className="shell grid-12 min-h-[calc(100svh-var(--nav-h))] content-between gap-y-12 pb-6 pt-8 md:pt-10">
        <div className="col-span-full flex items-center justify-between enter-fade" style={d(0)}>
          <p className="label">
            Portfolio <span className="text-glow">/</span> 2026
          </p>
          <p className="label hidden sm:block">(01) Index</p>
        </div>

        {/* Copy */}
        <div className="relative z-10 col-span-4 self-center md:col-span-7 md:row-start-2">
          <h1 id="hero-title" className="text-mega font-bold uppercase text-ink">
            <span className="enter-line">
              <span style={d(0.1)}>Rachmat</span>
            </span>
            <span className="enter-line">
              <span style={d(0.2)}>
                Febrian
                <sup className="ml-[0.04em] align-[1.15em] text-[0.22em] font-medium text-volt">®</sup>
              </span>
            </span>
          </h1>

          <p
            className="enter-fade mt-8 max-w-[19ch] font-serif text-statement italic text-ink md:mt-10"
            style={d(0.45)}
          >
            Building digital experiences that move beyond the ordinary.
          </p>

          <p className="enter-fade label mt-8 text-glow" style={d(0.55)}>
            Full Stack Developer <span className="mx-2 text-ink-muted">·</span> Creative Technologist
          </p>

          <div className="enter-fade mt-10" style={d(0.65)}>
            <Magnetic>
              <Link href="/work" className="btn btn-solid">
                Explore my work <span aria-hidden>↗</span>
              </Link>
            </Magnetic>
          </div>
        </div>

        {/* Portrait */}
        <div className="col-span-4 flex justify-end sm:col-span-3 sm:col-start-2 md:col-span-4 md:col-start-9 md:row-start-2 md:self-center">
          <PortraitStage className="w-[78vw] max-w-[30rem] sm:w-full" />
        </div>

        {/* Bottom information bar */}
        <div
          className="enter-fade col-span-full grid grid-cols-2 items-end gap-4 border-t border-line pt-5 md:grid-cols-3"
          style={d(0.8)}
        >
          <div>
            <p className="label text-ink">
              {location.city}, {location.country}
            </p>
            <p className="label mt-1.5 hidden tabular-nums sm:block">{location.coords}</p>
          </div>
          <p className="label hidden text-center md:block">
            Local time <LocalTime className="ml-2 text-ink" />
          </p>
          <a
            href="#selected-works"
            className="group flex items-center justify-end gap-3 label text-ink"
            aria-label="Scroll to selected works"
          >
            Scroll
            <span aria-hidden className="relative block h-8 w-px overflow-hidden bg-line">
              <span className="scroll-line absolute inset-0 bg-glow" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
