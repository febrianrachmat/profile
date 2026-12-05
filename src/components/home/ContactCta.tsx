import Link from "next/link";
import MaskText from "@/components/ui/MaskText";
import CopyButton from "@/components/ui/CopyButton";
import Magnetic from "@/components/motion/Magnetic";
import { GitHubIcon, LinkedInIcon } from "@/components/Icons";
import { contact } from "@/lib/site";

export default function ContactCta() {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden pb-24 pt-section md:pb-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-[40vmax] left-1/2 -z-10 h-[80vmax] w-[80vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--c-volt)/0.14),transparent_70%)]"
      />
      <div className="shell">
        <div className="flex items-center gap-4 border-t border-line pt-5" data-reveal="">
          <span className="label-index">(05)</span>
          <span className="label">Contact</span>
        </div>

        <p className="mt-16 font-serif text-statement italic text-glow md:mt-24" data-reveal="">
          Have an idea?
        </p>
        <MaskText
          as="h2"
          id="cta-title"
          lines={["Let's build", "something", "extraordinary."]}
          className="mt-4 text-display-1 font-medium uppercase"
        />

        <div className="mt-16 grid-12 gap-y-10 md:mt-24">
          <div className="col-span-full md:col-span-7" data-reveal="">
            <p className="label mb-4">Write to me</p>
            <a
              href={`mailto:${contact.email}`}
              className="link-draw break-all font-display text-display-3 text-ink"
            >
              {contact.email}
            </a>
            <div className="mt-5">
              <CopyButton value={contact.email} label="Copy address" />
            </div>
          </div>

          <div className="col-span-full flex flex-col gap-8 md:col-span-4 md:col-start-9 md:items-end md:justify-end" data-reveal="">
            <div className="flex gap-3">
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-line-strong text-ink transition-colors duration-300 hover:border-volt hover:bg-volt"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
              <a
                href={contact.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-line-strong text-ink transition-colors duration-300 hover:border-volt hover:bg-volt"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>
            </div>
            <Magnetic>
              <Link href="/contact" className="btn btn-solid">
                Start a conversation <span aria-hidden>↗</span>
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
