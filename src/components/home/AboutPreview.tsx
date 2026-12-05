import Link from "next/link";
import MaskText from "@/components/ui/MaskText";
import { ledger, storyLede, storyParagraphs } from "@/lib/story";

export default function AboutPreview() {
  return (
    <section aria-labelledby="about-title" className="shell pt-section">
      <div className="flex items-center gap-4 border-t border-line pt-5" data-reveal="">
        <span className="label-index">(03)</span>
        <span className="label">About</span>
      </div>

      <div className="grid-12 mt-14 gap-y-14 md:mt-20">
        <div className="col-span-full md:col-span-6">
          <div className="md:sticky md:top-32">
            <MaskText
              id="about-title"
              lines={["A different path.", "A different", "perspective."]}
              className="text-display-1 font-medium uppercase"
            />
          </div>
        </div>

        <div className="col-span-full md:col-span-5 md:col-start-8">
          <p className="font-serif text-statement italic text-ink" data-reveal="">
            {storyLede}
          </p>
          <div className="prose-editorial mt-10" data-stagger="">
            {storyParagraphs.map((p) => (
              <p key={p.slice(0, 24)} data-reveal="">
                {p}
              </p>
            ))}
          </div>

          <ol className="mt-14 border-t border-line" data-stagger="">
            {ledger.map((row) => (
              <li
                key={row.period}
                className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-line py-5"
                data-reveal=""
              >
                <span className="label tabular-nums">{row.period}</span>
                <span>
                  <span className="block font-display text-ink">{row.title}</span>
                  <span className="text-sm">{row.place}</span>
                </span>
              </li>
            ))}
          </ol>

          <Link href="/about" className="label link-draw mt-10 inline-block text-ink" data-reveal="">
            The full story →
          </Link>
        </div>
      </div>
    </section>
  );
}
