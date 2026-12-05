/**
 * Technical capabilities, grouped for the homepage arsenal and /stack.
 *
 * Every entry is backed by something in content.ts: a project's tech list,
 * a case-study detail, or the skill tiers. `level` mirrors those tiers
 * ("core" = Core Stack, "familiar" = Familiar / Growing). Technologies with
 * no supporting evidence (e.g. Express.js, MySQL) are intentionally absent.
 */
export type Tech = {
  name: string;
  level: "core" | "familiar";
  /** How it is actually used, in one or two sentences */
  usage: string;
  /** Project slugs where it is used */
  projects: string[];
};

export type StackGroup = {
  id: string;
  index: string;
  title: string;
  summary: string;
  items: Tech[];
};

export const stackGroups: StackGroup[] = [
  {
    id: "frontend",
    index: "01",
    title: "Frontend Engineering",
    summary:
      "Interfaces that read well on a phone, work without a mouse, and keep server state honest.",
    items: [
      {
        name: "React",
        level: "core",
        usage:
          "The component model behind every frontend here, from MamaBear's chat replies to SHARK's keyboard-accessible star rating.",
        projects: ["mamabear", "shark", "set-point", "flowpilot", "kinova", "veldt", "velmont"],
      },
      {
        name: "Next.js",
        level: "core",
        usage:
          "The app framework for every shipped frontend: storefronts, role-based dashboards, and this portfolio.",
        projects: ["mamabear", "shark", "set-point", "flowpilot", "kinova", "veldt", "velmont"],
      },
      {
        name: "TypeScript",
        level: "core",
        usage:
          "Strict types end to end. In MamaBear, inconsistent AI payloads are parsed once at the service boundary so components only see clean types.",
        projects: ["mamabear", "shark", "veldt"],
      },
      {
        name: "JavaScript",
        level: "core",
        usage:
          "The language under all of it, down to browser APIs such as the IntersectionObserver behind SHARK's first infinite-scroll version.",
        projects: ["shark"],
      },
      {
        name: "Tailwind CSS",
        level: "core",
        usage:
          "The styling system for MamaBear, VELDT, VELMONT, and this site's design tokens.",
        projects: ["mamabear", "veldt", "velmont"],
      },
    ],
  },
  {
    id: "backend",
    index: "02",
    title: "Backend Engineering",
    summary:
      "APIs where business rules live on the server, not in the UI that happens to call them.",
    items: [
      {
        name: "Node.js",
        level: "core",
        usage:
          "The runtime for every API I've built. Kinova's API runs as a single Node service, which shaped its choice of SSE over WebSockets.",
        projects: ["kinova", "revobank", "set-point", "flowpilot"],
      },
      {
        name: "NestJS",
        level: "core",
        usage:
          "Modular APIs: Kinova's per-role state machine, RevoBank's deposit, withdraw, and transfer endpoints, and FlowPilot's Clean Architecture with refresh-token rotation.",
        projects: ["kinova", "revobank", "set-point", "flowpilot", "shark"],
      },
    ],
  },
  {
    id: "data",
    index: "03",
    title: "Database & Architecture",
    summary:
      "Schemas modeled after the real lifecycle, and tests that run against a real database.",
    items: [
      {
        name: "PostgreSQL",
        level: "core",
        usage:
          "The primary database. Kinova's integration suite runs the full patient journey against a dedicated Postgres in CI.",
        projects: ["kinova", "revobank", "set-point", "flowpilot", "shark"],
      },
      {
        name: "Prisma",
        level: "core",
        usage:
          "Schema and migrations: 15 models behind Kinova's API, versioned migrations in RevoBank.",
        projects: ["kinova", "revobank", "set-point", "flowpilot", "shark"],
      },
      {
        name: "MongoDB",
        level: "familiar",
        usage: "Worked with it and still deepening; not yet behind a shipped project here.",
        projects: [],
      },
    ],
  },
  {
    id: "devops",
    index: "04",
    title: "DevOps & Tools",
    summary:
      "Pipelines that check every push, and hosting that keeps demos reachable.",
    items: [
      {
        name: "Docker",
        level: "familiar",
        usage:
          "Part of the build-and-deploy toolchain through the RevoU Full Stack program.",
        projects: [],
      },
      {
        name: "GitHub Actions",
        level: "core",
        usage:
          "Kinova's CI runs unit coverage, Postgres integration tests, and a production build on every push to main. This site runs type-check, lint, and build.",
        projects: ["kinova"],
      },
      {
        name: "CI/CD",
        level: "core",
        usage:
          "Main stays deployable: tests and a production build gate every merge before it ships.",
        projects: ["kinova"],
      },
      {
        name: "Vercel",
        level: "core",
        usage: "Hosts every live frontend in the archive, including this site.",
        projects: ["mamabear", "shark", "set-point", "flowpilot", "kinova", "veldt", "velmont"],
      },
      {
        name: "Railway",
        level: "core",
        usage: "Hosted the Kinova and RevoBank APIs with their Swagger docs.",
        projects: ["kinova", "revobank"],
      },
      {
        name: "Git",
        level: "core",
        usage:
          "Solo and team workflows: 230+ commits across Kinova, a seven-contributor repo on MamaBear, and leading four engineers on SHARK.",
        projects: ["kinova", "mamabear", "shark"],
      },
    ],
  },
];

/** Libraries and patterns that show up across projects */
export const toolkit: Tech[] = [
  { name: "TanStack Query", level: "core", usage: "Server state and cache invalidation.", projects: ["shark", "set-point", "flowpilot", "veldt"] },
  { name: "Zustand", level: "core", usage: "Client state such as carts.", projects: ["mamabear", "flowpilot", "veldt"] },
  { name: "Zod", level: "core", usage: "Runtime validation for forms and payloads.", projects: ["set-point", "shark"] },
  { name: "JWT", level: "core", usage: "Auth with role-based access.", projects: ["kinova", "revobank", "flowpilot"] },
  { name: "Server-Sent Events", level: "core", usage: "Live consultation chat.", projects: ["kinova"] },
  { name: "Swagger", level: "core", usage: "Documented API surfaces.", projects: ["revobank", "kinova"] },
  { name: "Nx", level: "familiar", usage: "Monorepo for frontend and APIs.", projects: ["shark"] },
];

/** From the "Familiar / Growing" tier */
export const exploring = [
  "Vue.js",
  "GraphQL",
  "Python",
  "Neon",
  "opscrl (NestJS PaaS)",
  "Sentry",
  "Framer Motion",
];

/** Homepage marquee-free summary: every technology name, in group order */
export const allTech = stackGroups.flatMap((g) => g.items.map((i) => i.name));
