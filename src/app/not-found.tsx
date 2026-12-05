import Link from "next/link";

export default function NotFound() {
  return (
    <section className="shell flex min-h-[85svh] flex-col justify-center pt-[var(--nav-h)]">
      <p className="label enter-fade">
        Error <span className="text-glow">/</span> 404
      </p>
      <h1 className="mt-6 text-mega font-bold uppercase">
        <span className="enter-line">
          <span style={{ ["--d" as string]: 0.1 }}>Lost in</span>
        </span>
        <span className="enter-line">
          <span style={{ ["--d" as string]: 0.18 }}>
            the <span className="font-serif font-normal normal-case italic text-glow">void.</span>
          </span>
        </span>
      </h1>
      <p className="enter-fade mt-8 max-w-md leading-relaxed" style={{ ["--d" as string]: 0.35 }}>
        This page doesn&apos;t exist or has moved. The work is still where it was.
      </p>
      <div className="enter-fade mt-10 flex flex-wrap gap-4" style={{ ["--d" as string]: 0.45 }}>
        <Link href="/" className="btn btn-solid">
          Back home
        </Link>
        <Link href="/work" className="btn">
          See the work →
        </Link>
      </div>
    </section>
  );
}
