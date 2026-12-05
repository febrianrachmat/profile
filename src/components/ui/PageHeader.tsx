import type { ReactNode } from "react";

const d = (s: number) => ({ ["--d" as string]: s });

/**
 * Top of every inner page. Uses CSS entrances (not scroll triggers) because
 * it is above the fold and holds the page's largest text.
 */
export default function PageHeader({
  eyebrow,
  lines,
  intro,
  aside,
}: {
  eyebrow: ReactNode;
  lines: ReactNode[];
  intro?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="shell pb-16 pt-[calc(var(--nav-h)+3.5rem)] md:pb-24 md:pt-[calc(var(--nav-h)+6rem)]">
      <p className="label enter-fade" style={d(0)}>
        {eyebrow}
      </p>
      <h1 className="mt-8 text-mega font-bold uppercase">
        {lines.map((line, i) => (
          <span key={i} className="enter-line">
            <span style={d(0.08 + i * 0.08)}>{line}</span>
          </span>
        ))}
      </h1>
      {(intro || aside) && (
        <div className="mt-12 grid-12 gap-y-8 md:mt-16">
          {intro && (
            <div
              className="enter-fade col-span-full font-serif text-statement italic text-ink md:col-span-7"
              style={d(0.35)}
            >
              {intro}
            </div>
          )}
          {aside && (
            <div className="enter-fade col-span-full md:col-span-4 md:col-start-9 md:self-end" style={d(0.45)}>
              {aside}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
