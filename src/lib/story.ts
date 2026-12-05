/**
 * Career story copy shared by the homepage and /about. Facts come from
 * content.ts (timeline, aboutShift, case studies); this file only phrases them.
 */

export const storyLede =
  "I came to software from physiotherapy. In clinics, the hard part was rarely the treatment. It was everything around it.";

export const storyParagraphs = [
  "Five years at Airlangga University, clinical internships, and a thesis on core exercise and vertical jump in athletes. Along the way I kept seeing the same friction: patients calling to ask who was free, schedules kept by hand, proof of payment living in screenshots.",
  "So I retrained. RevoU's Full Stack Software Engineering program turned that friction into my capstone, Kinova: a physiotherapy booking platform I scoped, designed, and built alone, from the Prisma schema to the Next.js dashboards.",
  "Since then I've led four frontend engineers on SHARK and built an AI care chat as an intern at MamaBear. The clinical habit stayed with me: assess before you treat. I read the data and reproduce the bug before I write the fix.",
];

export const ledger = [
  { period: "2018 — 2023", title: "Bachelor of Physiotherapy", place: "Airlangga University" },
  { period: "2025 — 2026", title: "Full Stack Software Engineering", place: "RevoU" },
  { period: "2026", title: "Kinova · SHARK · MamaBear", place: "Capstone, team lead, internship" },
];

/** Engineering principles, each drawn from a real decision in a case study. */
export const principles = [
  {
    title: "Rules live on the server.",
    body: "In Kinova, every role gets an explicit transition matrix in the service layer, so a crafted request can't skip payment. Checks in the UI are a convenience, not a guarantee.",
    source: "kinova",
  },
  {
    title: "Parse once, at the boundary.",
    body: "MamaBear's AI payloads arrived in many shapes. They are normalized into typed messages in one place, so components only ever see clean data.",
    source: "mamabear",
  },
  {
    title: "Accessible is part of done.",
    body: "SHARK's star rating is a real radiogroup: arrow keys, Home and End, one tab stop. About 150 lines for the field every reviewer has to fill in.",
    source: "shark",
  },
  {
    title: "Test against something real.",
    body: "Mocks can't catch a broken query. Kinova's integration suite runs the full patient journey against a dedicated Postgres in CI.",
    source: "kinova",
  },
];
