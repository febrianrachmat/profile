import {
  projects,
  projectSlug,
  projectCategories,
  type Project,
  type ProjectCategory,
} from "./content";

/** English, render-ready view of a project. All values come from content.ts. */
export type Work = {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  /** e.g. "Full-Stack · 2026" */
  period: string;
  year: string;
  category: ProjectCategory;
  categoryLabel: string;
  /** Short line for cards: the case-study summary when there is one */
  summary: string;
  description: string;
  kicker: string;
  tech: string[];
  cover: string;
  images: string[];
  live?: string;
  repos: { label: string; url: string }[];
  notice?: string;
  hasCaseStudy: boolean;
  source: Project;
};

function toWork(project: Project, i: number): Work {
  const category = projectCategories.find((c) => c.id === project.category);
  const repos = project.repos
    ? project.repos.map((r) => ({ label: `${r.label.en} repo`, url: r.url }))
    : project.repo
      ? [{ label: "GitHub repo", url: project.repo }]
      : [];
  const year = project.period.en.match(/20\d\d/)?.[0] ?? "2026";

  return {
    slug: projectSlug(project),
    index: String(i + 1).padStart(2, "0"),
    title: project.title,
    subtitle: project.subtitle.en,
    period: project.period.en,
    year,
    category: project.category,
    categoryLabel: category?.label.en ?? project.category,
    summary: project.caseStudy?.card.summary.en ?? project.subtitle.en,
    description: project.description.en,
    kicker: project.caseStudy?.card.kicker.en ?? project.period.en,
    tech: project.tech,
    cover: project.image,
    images: project.images ?? [project.image],
    live: project.link,
    repos,
    notice: project.notice?.en,
    hasCaseStudy: Boolean(project.caseStudy),
    source: project,
  };
}

export const works: Work[] = projects.map(toWork);

/** slug → title, for lightweight links (safe to pass to client components) */
export const projectTitles: Record<string, string> = Object.fromEntries(
  works.map((w) => [w.slug, w.title]),
);

export function getWork(slug: string): Work | undefined {
  return works.find((w) => w.slug === slug);
}

export function getAdjacentWork(slug: string): Work {
  const i = works.findIndex((w) => w.slug === slug);
  return works[(i + 1) % works.length];
}

/** Homepage selection, in display order. */
export const selectedSlugs = ["set-point", "kinova", "mamabear", "shark"];

export const selectedWorks: Work[] = selectedSlugs
  .map((slug) => getWork(slug))
  .filter((w): w is Work => Boolean(w));

/** Featured on /work */
export const featuredSlug = "kinova";

export const workCategories = projectCategories.map((c) => ({
  id: c.id,
  label: c.label.en,
}));
