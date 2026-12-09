import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, PageShell } from "@/components/bits";
import { ArrowRight } from "@/components/icons";
import { PathProgress } from "@/components/path-progress";
import { PATHS, pathItemIds } from "@/lib/paths";
import { fieldById } from "@/lib/taxonomy";

export const metadata: Metadata = {
  title: "Starter paths",
  description: "Module-by-module reading and build plans for beginners in every field of software engineering.",
};

const STEPS = [
  { n: "01", t: "Read", d: "Each module has two or three readings, gentlest first. Every one comes with a plain-language summary." },
  { n: "02", t: "Build", d: "Every module ends with a small project. Implementing an idea is how it really sticks." },
  { n: "03", t: "Go deeper", d: "Optional readings for when you're hooked. Come back to them later, they'll still be here." },
];

export default function PathsPage() {
  return (
    <PageShell>
      <PageHeader kicker={`${PATHS.length} fields · read, build, go deeper`} title="Start here" plate="rookery">
        New to reading papers? Pick a field. Each starter path is a short sequence of modules: a few readings
        in the right order, then something to build. No prior research experience needed.
      </PageHeader>

      <ol className="mt-10 grid divide-y divide-dashed divide-white/20 cobalt-weave text-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {STEPS.map((s) => (
          <li key={s.n} className="relative z-10 p-6 sm:p-7">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/65">
              Pass {s.n}
            </span>
            <p className="mt-3 font-serif text-[26px] font-normal tracking-[-0.02em] text-white">{s.t}</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-white/80">{s.d}</p>
          </li>
        ))}
      </ol>

      <ul className="stagger mt-12 grid border-t border-l border-dashed border-line bg-surface sm:grid-cols-2 lg:grid-cols-3">
        {PATHS.map((p, idx) => {
          const ids = pathItemIds(p);
          return (
            <li key={p.slug} className="border-r border-b border-dashed border-line">
              <Link
                href={`/paths/${p.slug}`}
                className="card-hover pressable hover-fade flex h-full flex-col p-6 hover:bg-surface-2/60"
              >
                <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">
                  Path {String(idx + 1).padStart(2, "0")} {"//"} {fieldById[p.field].short}
                </p>
                <h2 className="mt-3 font-serif text-[24px] font-normal leading-tight tracking-[-0.02em] text-fg">
                  {p.title}
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-fg-2">{p.tagline}</p>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3">
                  {p.modules.length} modules · {ids.length} readings · ~{p.weeks} weeks
                </p>
                <div className="mt-auto flex items-end gap-4 pt-6">
                  <PathProgress ids={ids} size="sm" />
                  <ArrowRight className="card-arrow shrink-0 text-fg-3" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
}
