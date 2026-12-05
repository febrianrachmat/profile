import type { ReactNode } from "react";

type Props = {
  as?: "h1" | "h2" | "h3" | "p" | "div";
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  /**
   * "enter": CSS entrance on first paint (use above the fold).
   * "scroll": revealed by MotionController when scrolled into view.
   */
  mode?: "enter" | "scroll";
  /** Seconds before the first line starts (enter mode) */
  delay?: number;
  /** Seconds between lines (enter mode) */
  step?: number;
  id?: string;
};

/**
 * Headline whose lines rise out of a mask. Lines are explicit, so the break
 * points are art-directed rather than left to the browser.
 */
export default function MaskText({
  as: Tag = "h2",
  lines,
  className = "",
  lineClassName = "",
  mode = "scroll",
  delay = 0,
  step = 0.08,
  id,
}: Props) {
  if (mode === "enter") {
    return (
      <Tag id={id} className={className}>
        {lines.map((line, i) => (
          <span key={i} className={`enter-line ${lineClassName}`}>
            <span style={{ ["--d" as string]: delay + i * step }}>{line}</span>
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag id={id} className={className} data-mask="">
      {lines.map((line, i) => (
        <span key={i} data-mask-line="" className={lineClassName}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  );
}
