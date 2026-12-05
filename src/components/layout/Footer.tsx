import Link from "next/link";
import { profile } from "@/lib/content";
import { contact, location, navLinks } from "@/lib/site";
import LocalTime from "./LocalTime";
import BackToTop from "./BackToTop";
import Logo from "./Logo";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-line">
      <div className="shell grid-12 gap-y-12 py-16 md:py-20">
        <div className="col-span-4 md:col-span-5">
          <Link href="/" aria-label="Home" className="inline-block">
            <Logo className="h-20 md:h-28" />
          </Link>
          <p className="mt-6 max-w-xs text-sm leading-relaxed">
            {profile.role.en}. Building end to end from{" "}
            {location.city}, {location.country}.
          </p>
        </div>

        <nav aria-label="Footer" className="col-span-2 md:col-span-2 md:col-start-7">
          <p className="label mb-5">Index</p>
          <ul className="space-y-2.5">
            {[{ href: "/", label: "Home" }, ...navLinks].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-draw text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-2 md:col-span-2">
          <p className="label mb-5">Elsewhere</p>
          <ul className="space-y-2.5">
            <li>
              <a href={contact.linkedin} target="_blank" rel="noreferrer" className="link-draw text-ink">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={contact.github} target="_blank" rel="noreferrer" className="link-draw text-ink">
                GitHub
              </a>
            </li>
            <li>
              <a href={contact.instagram} target="_blank" rel="noreferrer" className="link-draw text-ink">
                Instagram
              </a>
            </li>
            <li>
              <a href={contact.resume} target="_blank" rel="noreferrer" className="link-draw text-ink">
                Résumé (PDF)
              </a>
            </li>
          </ul>
        </div>

        <div className="col-span-4 md:col-span-2">
          <p className="label mb-5">Local time</p>
          <p className="font-display text-2xl text-ink">
            <LocalTime />
          </p>
          <p className="mt-1 text-sm">{location.tzLabel}</p>
        </div>
      </div>

      <div className="shell flex flex-col gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="label normal-case tracking-[0.08em]">
          © {year} {profile.name}. Designed and built by hand.
        </p>
        <BackToTop />
      </div>
    </footer>
  );
}
