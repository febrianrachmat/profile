/**
 * Tracks whether the page is genuinely ready to be revealed.
 *
 * Tasks: the app has hydrated (true by the time this runs), web fonts are
 * loaded, and every above-the-fold priority image (next/image `priority`)
 * has decoded. Lazy images, analytics,
 * and other third-party resources are deliberately not awaited.
 *
 * `progress()` is the fraction of tasks complete. After `timeoutMs` the page
 * is treated as ready regardless, so a slow or failing asset can never trap
 * the visitor behind the overlay.
 */
export type Readiness = {
  progress: () => number;
  ready: () => boolean;
  /** ms timestamp of the last task completion (for smooth display easing) */
  lastChange: () => number;
  dispose: () => void;
};

export function trackReadiness(timeoutMs = 6000): Readiness {
  let total = 0;
  let done = 0;
  let last = performance.now();
  let timedOut = false;
  let disposed = false;

  const add = (task: Promise<unknown>) => {
    total++;
    task
      .catch(() => {})
      .then(() => {
        if (disposed) return;
        done++;
        last = performance.now();
      });
  };

  add(Promise.resolve()); // hydrated
  add(document.fonts ? document.fonts.ready : Promise.resolve());

  // next/image renders `priority` images without loading="lazy" (and preloads
  // them), so non-lazy images in <main> are exactly the above-the-fold set.
  const critical = document.querySelectorAll<HTMLImageElement>(
    'main img:not([loading="lazy"]), #rf-preloader img',
  );
  critical.forEach((img) => {
    add(img.complete && img.naturalWidth > 0 ? Promise.resolve() : img.decode());
  });

  const timer = window.setTimeout(() => {
    timedOut = true;
  }, timeoutMs);

  return {
    progress: () => (timedOut ? 1 : total === 0 ? 1 : done / total),
    ready: () => timedOut || done === total,
    lastChange: () => last,
    dispose: () => {
      disposed = true;
      window.clearTimeout(timer);
    },
  };
}
