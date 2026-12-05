# Rachmat Febrian — Portfolio

Personal portfolio of a full stack developer. Next.js App Router, TypeScript, Tailwind CSS, GSAP (+ ScrollTrigger), Lenis, and a React Three Fiber point-cloud portrait.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

CI (`.github/workflows/ci.yml`) runs type-check, lint, and a production build on every push.

## Routes

| Route          | What it is                                                        |
| -------------- | ----------------------------------------------------------------- |
| `/`            | Hero with particle portrait, selected works, about, stack, contact |
| `/work`        | Featured project + filterable archive                              |
| `/work/[slug]` | Case study for every project (sections render only if data exists) |
| `/about`       | Story, experience, education, engineering principles               |
| `/stack`       | Technology × project matrix and per-category detail                |
| `/contact`     | Email and verified social links                                    |

Old `/projects/[slug]` links redirect to `/work/[slug]`.

## Editing content

- **`src/lib/content.ts`** — single source of truth: profile, contact details, timeline, projects, and case studies (bilingual EN/ID; the site renders EN).
- **`src/lib/work.ts`** — homepage selection (`selectedSlugs`) and the featured project on `/work`.
- **`src/lib/stack.ts`** — skills, each tied to the projects that use it. Only add a technology with real usage behind it.
- **`src/lib/story.ts`** — career story and engineering principles copy.
- **`src/lib/site.ts`** — site URL, navigation, location, and the **portrait**.

### Replacing the portrait

Run `node scripts/build-brand-assets.mjs path/to/photo.jpg`. It writes a 4:5 JPEG to `public/portrait/rachmat-febrian.jpg`, which `portrait` in `src/lib/site.ts` points at; the particle system samples it automatically. The same script regenerates the RF monogram (`public/brand/rf-mark.png`) from `public/logo-original.png`.

## How the motion system works

- **Above the fold**: CSS entrance animations (`.enter-line`, `.enter-fade`, `.enter-clip`) so first paint never waits for JavaScript.
- **On scroll**: `MotionController` reads data attributes — `data-mask`, `data-reveal`, `data-stagger`, `data-parallax` — so server components need no client code.
- **Particles** (`src/components/hero/`): the portrait is sampled into a point cloud (edge + luminance weighted) and animated entirely in GLSL. Loaded after idle, paused off-screen, reduced on tablets, replaced by a static image on phones, with reduced motion, or without WebGL.
- **Page transitions**: `app/template.tsx` plays an entrance on client navigation only; it never delays navigation.
- **Preloader** (`src/components/preloader/`): "RF. — The Digital Entrance" plays once per tab session (`sessionStorage` key `rf-portfolio-preloader-seen`). An inline head script (`config.ts`) decides before first paint, so returning visits never flash it. The counter follows real readiness (hydration, fonts, priority images) with a 6 s cap; the page's own entrances are held until the dissolve, then play underneath it. Particles are Canvas 2D so the overlay paints before three.js loads. To see it again, open a new tab or run `sessionStorage.clear()`.
- Everything respects `prefers-reduced-motion`. The custom cursor and magnetic buttons only run on fine pointers.
