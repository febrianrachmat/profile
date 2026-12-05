import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import WorkArchive, { type ArchiveItem } from "@/components/work/WorkArchive";
import { featuredSlug, getWork, workCategories, works } from "@/lib/work";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Project archive: full stack platforms, frontend builds, and APIs, with case studies for Kinova, MamaBear, and SHARK.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  const featured = getWork(featuredSlug)!;
  const items: ArchiveItem[] = works.map((w) => ({
    slug: w.slug,
    index: w.index,
    title: w.title,
    subtitle: w.subtitle,
    category: w.category,
    categoryLabel: w.categoryLabel,
    tech: w.tech,
    year: w.year,
    cover: w.cover,
    hasCaseStudy: w.hasCaseStudy,
  }));
  const caseStudyCount = works.filter((w) => w.hasCaseStudy).length;

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            Archive <span className="text-glow">/</span> {String(works.length).padStart(2, "0")} projects
          </>
        }
        lines={["Work"]}
        intro="Platforms, storefronts, and APIs I've designed, built, and shipped."
        aside={
          <p className="text-sm leading-relaxed">
            {caseStudyCount} long-form case studies, plus the projects behind them. Every entry links
            to its code.
          </p>
        }
      />

      {/* Featured */}
      <section aria-labelledby="featured-title" className="shell">
        <div className="flex items-center justify-between border-t border-line pt-5">
          <span className="label">
            <span className="text-glow">Featured</span> / {featured.kicker}
          </span>
          <span className="label-index">({featured.index})</span>
        </div>
        <Link
          href={`/work/${featured.slug}`}
          data-cursor="Read"
          className="group mt-8 block"
          aria-labelledby="featured-title"
        >
          <div className="enter-clip relative aspect-[16/10] overflow-hidden bg-night-2 md:aspect-[21/9]" style={{ ["--d" as string]: 0.5 }}>
            <Image
              src={featured.cover}
              alt={`${featured.title}: ${featured.subtitle}`}
              fill
              priority
              sizes="100vw"
              className="img-duotone object-cover object-top group-hover:scale-[1.03]"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 grid gap-4 p-5 md:grid-cols-12 md:items-end md:p-10">
              <h2
                id="featured-title"
                className="text-display-1 font-medium uppercase md:col-span-7"
              >
                {featured.title}
              </h2>
              <p className="hidden max-w-sm text-sm leading-relaxed text-ink md:col-span-4 md:col-start-9 md:block">
                {featured.summary}
              </p>
            </div>
          </div>
        </Link>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm">{featured.tech.join("  ·  ")}</p>
          <Link href={`/work/${featured.slug}`} className="label link-draw text-ink">
            Read the case study →
          </Link>
        </div>
      </section>

      {/* Archive */}
      <section aria-labelledby="archive-title" className="shell pt-section">
        <div className="flex items-center gap-4 border-t border-line pt-5">
          <span className="label-index">(02)</span>
          <h2 id="archive-title" className="label">
            Index of work
          </h2>
        </div>
        <div className="mt-10">
          <WorkArchive items={items} categories={workCategories} />
        </div>
      </section>
      <div className="h-section" aria-hidden />
    </>
  );
}
