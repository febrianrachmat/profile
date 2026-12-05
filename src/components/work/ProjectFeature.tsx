import Image from "next/image";
import Link from "next/link";
import type { Work } from "@/lib/work";

type Variant = 0 | 1 | 2 | 3;

/**
 * Four art-directed placements on the 12-column grid, so a sequence of
 * projects reads like a magazine layout rather than a card list.
 */
const layouts: Record<Variant, { media: string; text: string; aspect: string; parallax: number }> = {
  0: {
    media: "md:col-span-8 md:col-start-1",
    text: "md:col-span-4 md:col-start-9 md:self-end",
    aspect: "aspect-[16/10]",
    parallax: 6,
  },
  1: {
    media: "md:col-span-7 md:col-start-6 md:row-start-1",
    text: "md:col-span-4 md:col-start-1 md:row-start-1 md:self-start md:pt-24",
    aspect: "aspect-[4/3]",
    parallax: 8,
  },
  2: {
    media: "md:col-span-6 md:col-start-2",
    text: "md:col-span-4 md:col-start-9 md:self-center",
    aspect: "aspect-[5/4]",
    parallax: 8,
  },
  3: {
    media: "md:col-span-9 md:col-start-4 md:row-start-1",
    text: "md:col-span-3 md:col-start-1 md:row-start-1 md:self-end",
    aspect: "aspect-[16/9]",
    parallax: 5,
  },
};

export default function ProjectFeature({
  work,
  variant,
  priority = false,
}: {
  work: Work;
  variant: Variant;
  priority?: boolean;
}) {
  const l = layouts[variant];
  const href = `/work/${work.slug}`;

  return (
    <article className="grid-12 gap-y-8" aria-labelledby={`p-${work.slug}`}>
      <Link
        href={href}
        data-cursor="View"
        aria-label={`${work.title} case study`}
        tabIndex={-1}
        className={`group relative col-span-full block ${l.media}`}
        data-reveal=""
      >
        <div
          className={`relative overflow-hidden bg-night-2 [clip-path:inset(0)] transition-[clip-path] duration-900 ease-expo group-hover:[clip-path:inset(2.5%)] ${l.aspect}`}
        >
          <div className="absolute -inset-y-[10%] inset-x-0" data-parallax={l.parallax}>
            <Image
              src={work.cover}
              alt={`${work.title}: ${work.subtitle}`}
              fill
              priority={priority}
              sizes="(min-width: 768px) 66vw, 100vw"
              className="img-duotone object-cover object-top group-hover:scale-[1.04]"
            />
          </div>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/60 to-transparent opacity-100 transition-opacity duration-900 group-hover:opacity-0" />
        </div>
        <span aria-hidden className="label-index absolute -top-6 left-0">
          ({work.index})
        </span>
      </Link>

      <div className={`col-span-full ${l.text}`} data-stagger="">
        <p className="label" data-reveal="">
          {work.kicker}
        </p>
        <h3
          id={`p-${work.slug}`}
          className="mt-4 text-display-2 font-medium uppercase"
          data-reveal=""
        >
          <Link href={href} className="transition-colors duration-300 hover:text-glow">
            {work.title}
          </Link>
        </h3>
        <p className="mt-5 max-w-md leading-relaxed" data-reveal="">
          {work.summary}
        </p>
        <p className="mt-5 font-display text-[0.8rem] uppercase tracking-[0.12em] text-ink" data-reveal="">
          {work.tech.slice(0, 4).join("  /  ")}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3" data-reveal="">
          <Link href={href} className="label link-draw text-ink">
            {work.hasCaseStudy ? "Read case study →" : "Project details →"}
          </Link>
          {work.live && (
            <a
              href={work.live}
              target="_blank"
              rel="noreferrer"
              className="label link-draw text-glow"
            >
              View project ↗
            </a>
          )}
        </div>
        {work.notice && (
          <p className="mt-4 text-xs leading-relaxed text-ink-muted/80" data-reveal="">
            Note: the demo&apos;s backend hosting has lapsed; details in the case study.
          </p>
        )}
      </div>
    </article>
  );
}
