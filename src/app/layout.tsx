import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Inter, Instrument_Serif, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { profile } from "@/lib/content";
import { portrait, siteUrl } from "@/lib/site";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/motion/SmoothScroll";
import MotionController from "@/components/motion/MotionController";
import Cursor from "@/components/motion/Cursor";
import Preloader from "@/components/preloader/Preloader";
import { preloaderHeadScript } from "@/components/preloader/config";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "500", "700"],
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  weight: ["400"],
  style: ["normal", "italic"],
});

const title = `${profile.name} · Full Stack Developer & Creative Technologist`;
const description =
  "Full stack developer in Surabaya building end-to-end products with Next.js, NestJS, and PostgreSQL. Case studies from Kinova, MamaBear, SHARK, and more.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  keywords: [
    "Full Stack Developer",
    "Frontend Engineer",
    "Creative Technologist",
    "Next.js",
    "React",
    "NestJS",
    "TypeScript",
    "Surabaya",
    profile.name,
  ],
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: profile.name,
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#080D1B",
  colorScheme: "dark",
};

// Runs before first paint: marks JS as available (so scroll-reveal initial
// states only hide what JS will reveal) and decides from sessionStorage
// whether this tab sees the preloader.
const jsFlag = preloaderHeadScript;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role.en,
  email: `mailto:${profile.email}`,
  url: siteUrl,
  image: `${siteUrl}${portrait.src}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Surabaya",
    addressCountry: "ID",
  },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Airlangga University" },
  sameAs: [profile.socials.github, profile.socials.linkedin, profile.socials.instagram].filter(Boolean),
  knowsAbout: ["Next.js", "React", "NestJS", "TypeScript", "PostgreSQL", "Prisma"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[110] rounded-full bg-volt px-5 py-3 font-display text-sm text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <SmoothScroll />
        <MotionController />
        <Cursor />
        <Preloader />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
