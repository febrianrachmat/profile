"use client";

import { useEffect, useState } from "react";

/** Copies text to the clipboard and confirms inline (announced to screen readers). */
export default function CopyButton({
  value,
  label = "Copy",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${value}`;
    }
  };

  return (
    <button type="button" onClick={copy} className={`label link-draw text-ink ${className}`}>
      <span aria-live="polite">{copied ? "Copied ✓" : label}</span>
    </button>
  );
}
