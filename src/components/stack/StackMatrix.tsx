"use client";

import Link from "next/link";
import { useState } from "react";
import type { StackGroup } from "@/lib/stack";

type Props = {
  groups: StackGroup[];
  projects: { slug: string; title: string }[];
};

/**
 * Technology × project grid. Hovering or focusing a row or column highlights
 * it, so you can read either "where is NestJS used?" or "what's in Kinova?".
 */
export default function StackMatrix({ groups, projects }: Props) {
  const [row, setRow] = useState<string | null>(null);
  const [col, setCol] = useState<string | null>(null);

  const clear = () => {
    setRow(null);
    setCol(null);
  };

  return (
    <div className="-mx-gutter overflow-x-auto px-gutter">
      <table className="w-full min-w-[46rem] border-collapse text-left" onMouseLeave={clear}>
        <caption className="sr-only">Technologies used in each project</caption>
        <thead>
          <tr>
            <th scope="col" className="label w-48 pb-5 align-bottom">
              Technology
            </th>
            {projects.map((p) => (
              <th
                key={p.slug}
                scope="col"
                className={`pb-5 align-bottom transition-colors duration-300 ${
                  col === p.slug ? "text-glow" : "text-ink-muted"
                }`}
              >
                <Link
                  href={`/work/${p.slug}`}
                  onMouseEnter={() => setCol(p.slug)}
                  onFocus={() => setCol(p.slug)}
                  onBlur={clear}
                  className="block font-display text-[0.7rem] font-medium uppercase tracking-[0.14em] [writing-mode:vertical-rl] rotate-180 hover:text-ink"
                >
                  {p.title}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.id}>
            <tr>
              <th colSpan={projects.length + 1} scope="colgroup" className="label-index border-t border-line-strong pb-2 pt-6 text-left">
                {g.index} · {g.title}
              </th>
            </tr>
            {g.items.map((tech) => {
              const rowActive = row === tech.name;
              return (
                <tr
                  key={tech.name}
                  onMouseEnter={() => setRow(tech.name)}
                  className="border-t border-line"
                >
                  <th
                    scope="row"
                    className={`py-3 pr-4 font-display text-base font-normal transition-colors duration-300 ${
                      rowActive ? "text-glow" : "text-ink"
                    }`}
                  >
                    {tech.name}
                  </th>
                  {projects.map((p) => {
                    const used = tech.projects.includes(p.slug);
                    const lit = used && (rowActive || col === p.slug);
                    const dim = (row || col) && !lit;
                    return (
                      <td
                        key={p.slug}
                        onMouseEnter={() => setCol(p.slug)}
                        className={`py-3 text-center transition-colors duration-300 ${
                          col === p.slug ? "bg-night-2/60" : ""
                        }`}
                      >
                        {used ? (
                          <span
                            className={`inline-block h-2.5 w-2.5 rounded-full transition-[background-color,transform,opacity] duration-300 ${
                              lit ? "scale-125 bg-glow" : "bg-volt"
                            } ${dim ? "opacity-40" : "opacity-100"}`}
                          >
                            <span className="sr-only">Used</span>
                          </span>
                        ) : (
                          <span aria-hidden className="inline-block h-px w-2 bg-line" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}
