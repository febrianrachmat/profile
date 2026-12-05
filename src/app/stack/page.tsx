import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import StackMatrix from "@/components/stack/StackMatrix";
import { exploring, stackGroups, toolkit } from "@/lib/stack";
import { projectTitles, works } from "@/lib/work";

export const metadata: Metadata = {
  title: "Stack",
  description:
    "Technical capabilities across frontend, backend, data, and DevOps, and the projects where each one is used.",
  alternates: { canonical: "/stack" },
};

function ProjectLinks({ slugs }: { slugs: string[] }) {
  if (slugs.length === 0) return <span className="text-sm text-ink-muted/80">Not yet in a shipped project</span>;
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {slugs.map((slug) => (
        <Link key={slug} href={`/work/${slug}`} className="link-draw text-sm text-ink">
          {projectTitles[slug] ?? slug}
        </Link>
      ))}
    </span>
  );
}

export default function StackPage() {
  const total = stackGroups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            Capabilities <span className="text-glow">/</span> {total} technologies
          </>
        }
        lines={["Stack"]}
        intro="What I build with, and the projects that prove it."
        aside={
          <p className="text-sm leading-relaxed">
            Nothing here is aspirational. Each entry points to the work it was used in; the ones I&apos;m still
            deepening are marked as familiar.
          </p>
        }
      />

      {/* Matrix */}
      <section aria-labelledby="matrix-title" className="shell">
        <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
          <h2 id="matrix-title" className="label">
            <span className="text-glow">(01)</span> Usage matrix
          </h2>
          <p className="label hidden sm:block">Hover a row or a project</p>
        </div>
        <div className="mt-10" data-reveal="">
          <StackMatrix groups={stackGroups} projects={works.map((w) => ({ slug: w.slug, title: w.title }))} />
        </div>
      </section>

      {/* Detail by category */}
      {stackGroups.map((group) => (
        <section key={group.id} aria-labelledby={`g-${group.id}`} className="shell pt-24 md:pt-36">
          <div className="grid-12 gap-y-8 border-t border-line pt-6">
            <div className="col-span-full md:col-span-4">
              <div className="md:sticky md:top-28" data-reveal="">
                <span className="label-index">({group.index})</span>
                <h2 id={`g-${group.id}`} className="mt-3 text-display-3 font-medium uppercase">
                  {group.title}
                </h2>
                <p className="mt-4 max-w-xs text-sm leading-relaxed">{group.summary}</p>
              </div>
            </div>
            <dl className="col-span-full md:col-span-7 md:col-start-6" data-stagger="">
              {group.items.map((tech) => (
                <div
                  key={tech.name}
                  className="grid gap-3 border-b border-line py-7 first:pt-0 md:grid-cols-[11rem_1fr] md:gap-8"
                  data-reveal=""
                >
                  <dt>
                    <span className="block font-display text-2xl text-ink">{tech.name}</span>
                    <span className={`label mt-2 block ${tech.level === "core" ? "text-glow" : ""}`}>
                      {tech.level === "core" ? "Core" : "Familiar"}
                    </span>
                  </dt>
                  <dd>
                    <p className="leading-relaxed">{tech.usage}</p>
                    <div className="mt-4">
                      <ProjectLinks slugs={tech.projects} />
                    </div>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}

      {/* Toolkit + exploring */}
      <section aria-labelledby="toolkit-title" className="shell pt-24 md:pt-36">
        <div className="grid-12 gap-y-12 border-t border-line pt-6">
          <div className="col-span-full md:col-span-7">
            <h2 id="toolkit-title" className="label">
              <span className="text-glow">(06)</span> Libraries &amp; patterns
            </h2>
            <ul className="mt-8" data-stagger="">
              {toolkit.map((t) => (
                <li
                  key={t.name}
                  className="grid gap-2 border-b border-line py-5 sm:grid-cols-[12rem_1fr_auto] sm:items-baseline sm:gap-6"
                  data-reveal=""
                >
                  <span className="font-display text-lg text-ink">{t.name}</span>
                  <span className="text-sm">{t.usage}</span>
                  <ProjectLinks slugs={t.projects} />
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-full md:col-span-4 md:col-start-9">
            <h2 className="label">
              <span className="text-glow">(07)</span> Exploring
            </h2>
            <p className="mt-8 text-sm leading-relaxed">
              Worked with, still growing. Listed so nobody has to guess, and kept separate so nobody over-reads it.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {exploring.map((name) => (
                <li key={name} className="chip">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="h-section" aria-hidden />
    </>
  );
}
