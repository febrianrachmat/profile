"use client";

import Link from "next/link";
import { useState } from "react";
import type { StackGroup, Tech } from "@/lib/stack";

type Props = {
  groups: StackGroup[];
  /** slug → project title, passed from the server so content.ts stays out of the bundle */
  titles: Record<string, string>;
};

function Detail({ tech, titles }: { tech: Tech; titles: Record<string, string> }) {
  return (
    <div aria-live="polite">
      <div className="flex items-center gap-3">
        <span className="chip">{tech.level === "core" ? "Core stack" : "Familiar · growing"}</span>
        <span className="label tabular-nums">
          {tech.projects.length > 0
            ? `${String(tech.projects.length).padStart(2, "0")} project${tech.projects.length > 1 ? "s" : ""}`
            : "No shipped project yet"}
        </span>
      </div>
      <p className="mt-6 font-display text-display-2 font-medium uppercase text-ink">{tech.name}</p>
      <p className="mt-5 max-w-md leading-relaxed">{tech.usage}</p>
      {tech.projects.length > 0 && (
        <ul className="mt-7 flex flex-wrap gap-2">
          {tech.projects.map((slug) => (
            <li key={slug}>
              <Link
                href={`/work/${slug}`}
                className="chip text-ink transition-colors duration-300 hover:border-volt hover:text-glow"
              >
                {titles[slug] ?? slug} ↗
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Category rows with every technology as a selectable term. Selecting one
 * (hover, focus, or tap) shows how it's used and in which projects.
 */
export default function StackExplorer({ groups, titles }: Props) {
  const [active, setActive] = useState<{ group: string; name: string }>({
    group: groups[0].id,
    name: groups[0].items[0].name,
  });

  const activeTech =
    groups.find((g) => g.id === active.group)?.items.find((i) => i.name === active.name) ??
    groups[0].items[0];

  return (
    <div className="grid-12 gap-y-10">
      <ol className="col-span-full md:col-span-7">
        {groups.map((group) => (
          <li key={group.id} className="border-t border-line py-8 md:py-10" data-reveal="">
            <div className="flex items-baseline gap-5">
              <span className="label-index">{group.index}</span>
              <div>
                <h3 className="text-display-3 font-medium uppercase">{group.title}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed">{group.summary}</p>
              </div>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-1 gap-y-1 pl-0 md:pl-11">
              {group.items.map((tech) => {
                const selected = active.group === group.id && active.name === tech.name;
                return (
                  <li key={tech.name}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onMouseEnter={() => setActive({ group: group.id, name: tech.name })}
                      onFocus={() => setActive({ group: group.id, name: tech.name })}
                      onClick={() => setActive({ group: group.id, name: tech.name })}
                      className={`group relative rounded-full px-4 py-2 font-display text-[clamp(1.05rem,1.6vw,1.35rem)] tracking-[-0.01em] transition-colors duration-300 ${
                        selected ? "bg-volt text-ink" : "text-ink hover:text-glow"
                      }`}
                    >
                      {tech.name}
                      {tech.level === "familiar" && (
                        <span className={`ml-1.5 align-super text-[0.6em] ${selected ? "text-ink" : "text-ink-muted"}`}>
                          *
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Mobile: details appear under the active group */}
            {active.group === group.id && (
              <div className="mt-8 border-l border-volt pl-5 md:hidden">
                <Detail tech={activeTech} titles={titles} />
              </div>
            )}
          </li>
        ))}
        <li className="border-t border-line pt-5">
          <p className="text-xs">* Familiar and still deepening, not yet core.</p>
        </li>
      </ol>

      <aside className="hidden md:col-span-4 md:col-start-9 md:block" aria-label="Technology details">
        <div className="sticky top-32 border-t border-volt pt-8">
          <Detail tech={activeTech} titles={titles} />
        </div>
      </aside>
    </div>
  );
}
