import type { ReactNode } from "react";
import MaskText from "./MaskText";

/**
 * Section opener: index + label on a hairline, then an oversized headline.
 */
export default function SectionHead({
  index,
  label,
  lines,
  aside,
  id,
  className = "",
}: {
  index: string;
  label: string;
  lines: ReactNode[];
  aside?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-center gap-4 border-t border-line pt-5" data-reveal="">
        <span className="label-index">({index})</span>
        <span className="label">{label}</span>
      </div>
      <div className="mt-10 flex flex-col gap-8 md:mt-14 md:flex-row md:items-end md:justify-between">
        <MaskText
          id={id}
          lines={lines}
          className="text-display-1 font-medium uppercase text-ink"
        />
        {aside && (
          <div className="max-w-sm md:pb-3" data-reveal="" data-reveal-delay="0.15">
            {aside}
          </div>
        )}
      </div>
    </div>
  );
}
