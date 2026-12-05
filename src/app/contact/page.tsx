import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import CopyButton from "@/components/ui/CopyButton";
import Availability from "@/components/layout/Availability";
import LocalTime from "@/components/layout/LocalTime";
import { contactCopy, ui } from "@/lib/content";
import { contact, location } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email, LinkedIn, and GitHub for Rachmat Febrian, full stack developer in Surabaya.",
  alternates: { canonical: "/contact" },
};

const channels = [
  {
    label: "LinkedIn",
    value: "in/rachmatfebrian",
    href: contact.linkedin,
  },
  {
    label: "GitHub",
    value: "@febrianrachmat",
    href: contact.github,
  },
  {
    label: "WhatsApp",
    value: "Message me",
    href: `${contact.whatsapp}?text=${encodeURIComponent(ui.waMessage.en)}`,
  },
  {
    label: "Instagram",
    value: "@rachmatfebrian",
    href: contact.instagram,
  },
  {
    label: "Résumé",
    value: "Download PDF",
    href: contact.resume,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow={
          <>
            Contact <span className="text-glow">/</span> Surabaya, ID
          </>
        }
        lines={["Let's", "talk."]}
        intro={contactCopy.intro.en}
        aside={<Availability />}
      />

      <section aria-label="Contact channels" className="shell">
        {/* Email: the primary channel */}
        <div className="border-t border-line pt-6">
          <p className="label">
            <span className="text-glow">(01)</span> Email, the fastest way to reach me
          </p>
          <a
            href={`mailto:${contact.email}`}
            className="group mt-8 block break-all font-display text-[clamp(1.6rem,5.6vw,5.5rem)] font-medium leading-none tracking-[-0.04em] text-ink transition-colors duration-300 hover:text-glow"
          >
            {contact.email}
            <span aria-hidden className="ml-3 inline-block text-volt transition-transform duration-600 ease-expo group-hover:-translate-y-1 group-hover:translate-x-1">
              ↗
            </span>
          </a>
          <div className="mt-6">
            <CopyButton value={contact.email} label="Copy address" />
          </div>
        </div>

        {/* Other channels */}
        <div className="mt-24 grid-12 gap-y-12">
          <div className="col-span-full md:col-span-8">
            <p className="label border-t border-line pt-6">
              <span className="text-glow">(02)</span> Elsewhere
            </p>
            <ul className="mt-4">
              {channels.map((c) => (
                <li key={c.label} className="border-b border-line">
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative isolate flex items-baseline justify-between gap-6 overflow-hidden py-6"
                  >
                    <span
                      aria-hidden
                      className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-night-2 transition-transform duration-600 ease-expo group-hover:scale-y-100"
                    />
                    <span className="label w-28 shrink-0">{c.label}</span>
                    <span className="flex-1 font-display text-[clamp(1.25rem,2.6vw,2.25rem)] tracking-[-0.02em] text-ink transition-transform duration-600 ease-expo group-hover:translate-x-2">
                      {c.value}
                    </span>
                    <span aria-hidden className="text-glow">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <aside className="col-span-full md:col-span-3 md:col-start-10" aria-label="Location">
            <p className="label border-t border-line pt-6">
              <span className="text-glow">(03)</span> Based in
            </p>
            <p className="mt-6 font-display text-2xl text-ink">
              {location.city},<br />
              {location.country}
            </p>
            <p className="label mt-3 tabular-nums">{location.coords}</p>
            <p className="mt-8 font-display text-4xl text-ink">
              <LocalTime />
            </p>
            <p className="label mt-2">{location.tzLabel}</p>
          </aside>
        </div>
      </section>

      <div className="h-section" aria-hidden />
    </>
  );
}
