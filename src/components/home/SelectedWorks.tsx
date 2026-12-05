import Link from "next/link";
import SectionHead from "@/components/ui/SectionHead";
import ProjectFeature from "@/components/work/ProjectFeature";
import Magnetic from "@/components/motion/Magnetic";
import { selectedWorks, works } from "@/lib/work";

export default function SelectedWorks() {
  return (
    <section id="selected-works" aria-labelledby="selected-title" className="shell scroll-mt-24 pt-section">
      <SectionHead
        id="selected-title"
        index="02"
        label="Selected works"
        lines={[
          "Selected",
          <>
            Works{" "}
            <span className="font-serif text-[0.42em] font-normal normal-case italic tracking-normal text-glow">
              / 2024—2026
            </span>
          </>,
        ]}
        aside={
          <p className="leading-relaxed">
            Four builds: a solo capstone, a frontend team I led, an internship storefront, and a
            tournament platform built end to end. Each one talks to a real API.
          </p>
        }
      />

      <div className="mt-24 space-y-28 md:mt-32 md:space-y-44">
        {selectedWorks.map((work, i) => (
          <ProjectFeature key={work.slug} work={work} variant={(i % 4) as 0 | 1 | 2 | 3} />
        ))}
      </div>

      <div className="mt-28 flex justify-center md:mt-40" data-reveal="">
        <Magnetic>
          <Link href="/work" className="btn">
            All work <span className="text-glow">({String(works.length).padStart(2, "0")})</span>
            <span aria-hidden>→</span>
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}
