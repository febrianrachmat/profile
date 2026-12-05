import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import CaseSection from "@/components/work/CaseSection";
import Availability from "@/components/layout/Availability";
import Magnetic from "@/components/motion/Magnetic";
import { about, aboutShift, timeline } from "@/lib/content";
import { contact, portrait } from "@/lib/site";
import { principles, storyLede, storyParagraphs } from "@/lib/story";
import { getWork } from "@/lib/work";

export const metadata: Metadata = {
  title: "About",
  description:
    "From physiotherapy to full stack engineering: education, experience, and how I approach building software.",
  alternates: { canonical: "/about" },
};

const education = timeline.filter((t) => t.type === "education" || t.type === "certification");
const experience = timeline.filter((t) => t.type === "work" || t.type === "internship");

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow={
          <>
            About <span className="text-glow">/</span> Rachmat Febrian
          </>
        }
        lines={["A different", "path."]}
        intro={storyLede}
        aside={<Availability />}
      />

      {/* Introduction */}
      <section aria-label="Introduction" className="shell">
        <div className="grid-12 gap-y-12 border-t border-line pt-10">
          <figure className="col-span-full md:col-span-5" data-reveal="">
            <div className="relative aspect-[4/5] overflow-hidden bg-night-2">
              <Image
                src={portrait.src}
                alt={portrait.alt}
                fill
                unoptimized={portrait.src.endsWith(".svg")}
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="label mt-4 flex justify-between">
              <span>Surabaya, Indonesia</span>
              <span className="text-glow">2026</span>
            </figcaption>
          </figure>

          <div className="col-span-full md:col-span-6 md:col-start-7">
            <div className="prose-editorial text-lg" data-stagger="">
              {about.map((paragraph, i) => (
                <p key={i} data-reveal="">
                  {paragraph.map((seg, j) =>
                    seg.bold ? <strong key={j}>{seg.text.en}</strong> : <span key={j}>{seg.text.en}</span>,
                  )}
                </p>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-4" data-reveal="">
              <Magnetic>
                <a href={contact.resume} target="_blank" rel="noreferrer" className="btn btn-solid">
                  Résumé (PDF) <span aria-hidden>↓</span>
                </a>
              </Magnetic>
              <Link href="/contact" className="btn">
                Get in touch
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Then / now */}
      <section aria-labelledby="shift-title" className="shell pt-section">
        <h2 id="shift-title" className="sr-only">
          The transition
        </h2>
        <div className="grid gap-px bg-line md:grid-cols-2" data-stagger="">
          {[
            { period: aboutShift.thenPeriod.en, label: aboutShift.thenLabel.en, body: aboutShift.thenBody.en, tone: "text-ink-muted" },
            { period: aboutShift.nowPeriod.en, label: aboutShift.nowLabel.en, body: aboutShift.nowBody.en, tone: "text-glow" },
          ].map((col, i) => (
            <div key={col.label} className="bg-night p-6 md:p-12" data-reveal="">
              <p className="label tabular-nums">
                {i === 0 ? "Then" : "Now"} · {col.period}
              </p>
              <p className={`mt-8 font-display text-display-1 font-medium uppercase ${col.tone}`}>{col.label}</p>
              <p className="mt-6 max-w-md leading-relaxed">{col.body}</p>
            </div>
          ))}
        </div>
      </section>

      <CaseSection index="01" title="The transition">
        <div className="prose-editorial" data-stagger="">
          {storyParagraphs.map((p) => (
            <p key={p.slice(0, 24)} data-reveal="">
              {p}
            </p>
          ))}
        </div>
      </CaseSection>

      <CaseSection index="02" title="Experience">
        <ol data-stagger="">
          {experience.map((item) => {
            const work = getWork(item.id);
            return (
              <li key={item.id} className="border-b border-line py-7 first:pt-0" data-reveal="">
                <p className="label tabular-nums">{item.period.en}</p>
                <h3 className="mt-3 font-display text-2xl text-ink">{item.title.en}</h3>
                <p className="mt-1 text-sm text-glow">{item.organization.en}</p>
                <p className="mt-3 leading-relaxed">{item.summary.en}</p>
                {work && (
                  <Link href={`/work/${work.slug}`} className="label link-draw mt-4 inline-block text-ink">
                    {work.hasCaseStudy ? "Read the case study →" : "See the project →"}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </CaseSection>

      <CaseSection index="03" title="Education">
        <ol data-stagger="">
          {education.map((item) => (
            <li
              key={item.id}
              className="grid gap-2 border-b border-line py-7 first:pt-0 md:grid-cols-[11rem_1fr] md:gap-6"
              data-reveal=""
            >
              <p className="label tabular-nums md:pt-1.5">{item.period.en}</p>
              <div>
                <h3 className="font-display text-2xl text-ink">{item.title.en}</h3>
                <p className="mt-1 text-sm text-glow">{item.organization.en}</p>
                <p className="mt-3 leading-relaxed">{item.summary.en}</p>
              </div>
            </li>
          ))}
        </ol>
      </CaseSection>

      <CaseSection index="04" title="How I build">
        <ol className="grid gap-px bg-line sm:grid-cols-2" data-stagger="">
          {principles.map((p, i) => {
            const work = getWork(p.source);
            return (
              <li key={p.title} className="flex flex-col bg-night p-6" data-reveal="">
                <span className="label-index">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 font-serif text-[1.75rem] italic leading-tight text-ink">{p.title}</h3>
                <p className="mt-4 flex-1 text-sm leading-relaxed">{p.body}</p>
                {work && (
                  <Link href={`/work/${work.slug}`} className="label link-draw mt-6 self-start text-ink">
                    From {work.title} →
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </CaseSection>

      <div className="h-section" aria-hidden />
    </>
  );
}
