"use client";

import { useSyncExternalStore } from "react";
import { location } from "@/lib/site";

const format = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: location.timeZone,
});

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(id);
}

/** Current time in Surabaya. Renders a placeholder on the server. */
export default function LocalTime({ className = "" }: { className?: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => format.format(new Date()),
    () => "--:--",
  );
  return (
    <time className={`tabular-nums ${className}`} suppressHydrationWarning>
      {time}
    </time>
  );
}
