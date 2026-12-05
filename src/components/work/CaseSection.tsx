import type { ReactNode } from "react";

/** Two-column case-study section: sticky index + title, content on the right. */
export default function CaseSection({
  index,
  title,
  children,
  id,
}: {
  index: string;
  title: string;
  children: ReactNode;
  id?: string;
}) {
  const headingId = id ?? `cs-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={headingId} className="shell pt-24 md:pt-36">
      <div className="grid-12 gap-y-8 border-t border-line pt-6">
        <div className="col-span-full md:col-span-4">
          <div className="md:sticky md:top-28" data-reveal="">
            <span className="label-index">({index})</span>
            <h2 id={headingId} className="mt-3 text-display-3 font-medium uppercase">
              {title}
            </h2>
          </div>
        </div>
        <div className="col-span-full md:col-span-7 md:col-start-6">{children}</div>
      </div>
    </section>
  );
}
