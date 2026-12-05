import { profile } from "@/lib/content";

/** Live availability flag, driven by profile.openToWork in content.ts */
export default function Availability({ className = "" }: { className?: string }) {
  const open = profile.openToWork;
  return (
    <p className={`flex items-center gap-3 label ${className}`}>
      <span aria-hidden className="relative flex h-2 w-2">
        {open && <span className="pulse-ring absolute inset-0 rounded-full bg-volt" />}
        <span className={`relative h-2 w-2 rounded-full ${open ? "bg-volt" : "bg-ink-muted"}`} />
      </span>
      <span className="text-ink">{open ? "Available for new roles" : "Currently engaged"}</span>
    </p>
  );
}
