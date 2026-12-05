import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import CaseSection from "@/components/work/CaseSection";
import Magnetic from "@/components/motion/Magnetic";
import { ui } from "@/lib/content";
import { contact } from "@/lib/site";
import { getAdjacentWork, getWork, works } from "@/lib/work";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) return {};
  const title = work.hasCaseStudy ? `${work.title} case study` : work.title;
  const description = `${work.subtitle}. ${work.summary}`;
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title, description, url: `/work/${slug}`, type: "article", images: [{ url: work.cover }] },
    twitter: { card: "summary_large_image", title, description, images: [work.cover] },
  };
}

const d = (s: number) => ({ ["--d" as string]: s });

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-line pt-4">
      <dt className="label">{label}</dt>
      <dd className="mt-3 text-sm leading-relaxed text-ink">{children}</dd>
    </div>
  );
}

export default async function CaseStudyPage({ params }: { params: Params }) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();

  const cs = work.source.caseStudy;
  const features = work.source.keyFeatures ?? [];
  const gallery = work.images.filter((src) => src !== work.cover);
  const next = getAdjacentWork(slug);

  // Number sections in the order they actually render
  let n = 0;
  const idx = () => String(++n).padStart(2, "0");

  return (
    <article>
      {/* Header */}
      <header className="shell pt-[calc(var(--nav-h)+2.5rem)] md:pt-[calc(var(--nav-h)+4.5rem)]">
        <div className="enter-fade flex flex-wrap items-center justify-between gap-4" style={d(0)}>
          <Link href="/work" className="label link-draw text-ink">
            ← All work
          </Link>
          <p className="label">
            <span className="text-glow">({work.index})</span> {work.kicker}
          </p>
        </div>

        <h1 className="mt-12 text-mega font-bold uppercase md:mt-16">
          <span className="enter-line">
            <span style={d(0.1)}>{work.title}</span>
          </span>
        </h1>
        <p className="enter-fade mt-6 max-w-3xl font-serif text-statement italic text-ink" style={d(0.3)}>
          {work.subtitle}
        </p>

        <dl className="enter-fade mt-14 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4" style={d(0.45)}>
          {cs && <Meta label={ui.csRole.en}>{cs.role.en}</Meta>}
          <Meta label={ui.csTimeline.en}>{cs ? cs.timeline.en : work.period}</Meta>
          <Meta label="Technologies">{work.tech.join(", ")}</Meta>
          <Meta label="Links">
            <span className="flex flex-col gap-2">
              {work.live && (
                <a href={work.live} target="_blank" rel="noreferrer" className="link-draw self-start text-glow">
                  {ui.liveDemo.en} ↗
                </a>
              )}
              {work.repos.map((r) => (
                <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="link-draw self-start">
                  {r.label} ↗
                </a>
              ))}
            </span>
          </Meta>
        </dl>

        {work.notice && (
          <p
            role="note"
            className="enter-fade mt-10 border-l-2 border-volt bg-night-2/60 px-5 py-4 text-sm leading-relaxed text-ink"
            style={d(0.55)}
          >
            <span className="label mr-3 text-glow">{ui.statusNote.en}</span>
            {work.notice}
          </p>
        )}
      </header>

      {/* Cover */}
      <div className="shell mt-14 md:mt-20">
        <div className="enter-clip relative aspect-[16/10] overflow-hidden bg-night-2" style={d(0.5)}>
          <Image
            src={work.cover}
            alt={`${work.title} cover`}
            fill
            priority
            sizes="(min-width: 1440px) 1340px, 100vw"
            className="object-cover object-top"
          />
        </div>
      </div>

      {/* Stats */}
      {cs && cs.stats.length > 0 && (
        <div className="shell mt-16 md:mt-24">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4" data-stagger="">
            {cs.stats.map((s) => (
              <div key={s.label.en} className="flex flex-col-reverse justify-end border-t border-line pt-5" data-reveal="">
                <dt className="mt-3 max-w-[16rem] text-sm leading-relaxed">{s.label.en}</dt>
                <dd className="font-display text-display-1 font-medium text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Overview */}
      <CaseSection index={idx()} title="Overview">
        <p className="font-serif text-statement italic text-ink" data-reveal="">
          {work.summary}
        </p>
        <div className="prose-editorial mt-8" data-reveal="">
          <p>{work.description}</p>
        </div>
        {features.length > 0 && (
          <div className="mt-12">
            <h3 className="label mb-2">Scope</h3>
            <ul data-stagger="">
              {features.map((f, i) => (
                <li key={f.en} className="flex gap-5 border-b border-line py-4" data-reveal="">
                  <span className="label-index pt-1">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-ink">{f.en}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CaseSection>

      {cs && (
        <CaseSection index={idx()} title={ui.csProblem.en}>
          <div className="prose-editorial" data-stagger="">
            {cs.problem.map((p) => (
              <p key={p.en.slice(0, 32)} data-reveal="">
                {p.en}
              </p>
            ))}
          </div>
        </CaseSection>
      )}

      {cs && (
        <CaseSection index={idx()} title="Architecture">
          <p className="font-display text-xl text-ink" data-reveal="">
            {cs.flow.title.en}
          </p>
          <ol className="mt-8 grid gap-px bg-line sm:grid-cols-2" data-stagger="">
            {cs.flow.steps.map((step, i) => (
              <li key={step.label.en} className="bg-night p-6" data-reveal="">
                <span className="label-index">Step {String(i + 1).padStart(2, "0")}</span>
                <p className="mt-4 font-display text-2xl uppercase tracking-[-0.02em] text-ink">{step.label.en}</p>
                <p className="mt-3 text-sm leading-relaxed">{step.note.en}</p>
              </li>
            ))}
          </ol>
          {cs.flow.footnote && (
            <p className="mt-6 text-sm leading-relaxed" data-reveal="">
              {cs.flow.footnote.en}
            </p>
          )}
        </CaseSection>
      )}

      {cs && (
        <CaseSection index={idx()} title={ui.csDecisions.en}>
          <div className="space-y-16">
            {cs.decisions.map((dec, i) => (
              <div key={dec.title.en} data-stagger="">
                <h3 className="text-display-3 font-medium" data-reveal="">
                  <span className="label-index mr-3 align-middle">{String.fromCharCode(65 + i)}</span>
                  {dec.title.en}
                </h3>
                <dl className="mt-6 grid gap-6 md:grid-cols-3">
                  {[
                    [ui.csContext.en, dec.context.en],
                    [ui.csChoice.en, dec.choice.en],
                    [ui.csTradeoff.en, dec.tradeoff.en],
                  ].map(([label, body]) => (
                    <div key={label} className="border-t border-line pt-4" data-reveal="">
                      <dt className={`label ${label === ui.csChoice.en ? "text-glow" : ""}`}>{label}</dt>
                      <dd className="mt-3 text-sm leading-relaxed">{body}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </CaseSection>
      )}

      {cs && (
        <CaseSection index={idx()} title="Challenges & solutions">
          <ul className="space-y-10" data-stagger="">
            {cs.challenges.map((c) => (
              <li key={c.title.en} data-reveal="">
                <h3 className="font-display text-2xl text-ink">{c.title.en}</h3>
                <p className="mt-3 leading-relaxed">{c.body.en}</p>
              </li>
            ))}
          </ul>
        </CaseSection>
      )}

      {gallery.length > 0 && (
        <section aria-labelledby="cs-screens" className="shell pt-24 md:pt-36">
          <div className="flex items-center gap-4 border-t border-line pt-6" data-reveal="">
            <span className="label-index">({idx()})</span>
            <h2 id="cs-screens" className="label">
              {ui.csScreens.en}
            </h2>
          </div>
          <div className="mt-10 grid-12 gap-y-6">
            {gallery.map((src, i) => {
              const wide = i % 3 === 0;
              return (
                <figure
                  key={src}
                  className={`relative col-span-full overflow-hidden bg-night-2 ${
                    wide ? "aspect-[16/9] md:col-span-12" : "aspect-[4/3] md:col-span-6"
                  }`}
                  data-reveal=""
                >
                  <Image
                    src={src}
                    alt={`${work.title} screenshot ${i + 1}`}
                    fill
                    sizes={wide ? "100vw" : "(min-width: 768px) 50vw, 100vw"}
                    className="object-cover object-top"
                  />
                </figure>
              );
            })}
          </div>
        </section>
      )}

      {cs && (
        <CaseSection index={idx()} title={ui.csOutcome.en}>
          <ul className="space-y-5" data-stagger="">
            {cs.outcome.map((o) => (
              <li key={o.en.slice(0, 32)} className="flex gap-4 text-lg leading-relaxed text-ink" data-reveal="">
                <span aria-hidden className="mt-3 h-px w-6 shrink-0 bg-volt" />
                {o.en}
              </li>
            ))}
          </ul>
          <h3 className="label mb-4 mt-14" data-reveal="">
            {ui.csNext.en}
          </h3>
          <ul className="space-y-3" data-stagger="">
            {cs.next.map((x) => (
              <li key={x.en.slice(0, 32)} className="leading-relaxed" data-reveal="">
                → {x.en}
              </li>
            ))}
          </ul>
        </CaseSection>
      )}

      {!cs && (
        <div className="shell pt-24 md:pt-32">
          <p className="max-w-2xl border-l-2 border-line-strong pl-5 text-sm leading-relaxed" data-reveal="">
            A long-form write-up for {work.title} isn&apos;t published yet. The overview and screenshots
            above come from the project itself, and the code is public
            {work.repos.length > 0 ? " in the linked repositories" : ""}. I&apos;m glad to walk through it on a call.
          </p>
        </div>
      )}

      {/* CTA */}
      <section className="shell pt-24 md:pt-36" aria-labelledby="cs-cta">
        <div className="grid-12 gap-y-8 border-t border-line pt-10">
          <h2 id="cs-cta" className="col-span-full text-display-2 font-medium uppercase md:col-span-7" data-reveal="">
            {ui.csCtaTitle.en}
          </h2>
          <div className="col-span-full md:col-span-4 md:col-start-9" data-reveal="">
            <p className="leading-relaxed">{ui.csCtaBody.en}</p>
            <div className="mt-6">
              <Magnetic>
                <a href={`mailto:${contact.email}?subject=${encodeURIComponent(work.title)}`} className="btn btn-solid">
                  Email me <span aria-hidden>↗</span>
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </section>

      {/* Next project */}
      <nav aria-label="Next project" className="shell pb-24 pt-24 md:pb-32 md:pt-36">
        <Link href={`/work/${next.slug}`} data-cursor="Next" className="group block border-t border-line pt-6">
          <span className="label">{ui.nextCaseStudy.en.replace("case study", "project")}</span>
          <span className="mt-6 grid items-end gap-8 md:grid-cols-12">
            <span className="block text-display-1 font-medium uppercase text-ink transition-colors duration-600 group-hover:text-glow md:col-span-7">
              {next.title} <span aria-hidden>→</span>
            </span>
            <span className="relative block aspect-[16/10] overflow-hidden bg-night-2 md:col-span-4 md:col-start-9">
              <Image
                src={next.cover}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="img-duotone object-cover object-top group-hover:scale-[1.04]"
              />
            </span>
          </span>
        </Link>
      </nav>
    </article>
  );
}
