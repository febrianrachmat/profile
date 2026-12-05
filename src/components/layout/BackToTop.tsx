"use client";

import { getLenis } from "@/components/motion/SmoothScroll";

export default function BackToTop() {
  const toTop = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button type="button" onClick={toTop} className="label link-draw self-start text-ink">
      Back to top ↑
    </button>
  );
}
