import type { Metadata } from "next";
import Link from "next/link";
import { Dot, LevelMeter, PageHeader, PageShell } from "@/components/bits";
import { ArrowUpRight } from "@/components/icons";
import { KIND_LABEL, SOURCES, type SourceKind } from "@/lib/sources";
import { fieldById } from "@/lib/taxonomy";

export const metadata: Metadata = {
  title: "Sources",
  description: "The engineering blogs, research labs and writers we follow, and why each one is worth your time.",
};

const ORDER: SourceKind[] = ["company", "lab", "individual", "papers"];
const BLURB: Record<SourceKind, string> = {
  company: "Teams that write honestly about real architecture, tradeoffs and failures, not marketing.",
  lab: "Where the ideas come from. Summaries of new research by the people who did it.",
  individual: "Engineers whose writing consistently teaches something.",
  papers: "Brand-new research. Upvotes and categories help separate signal from noise.",
};

export default function SourcesPage() {
  return (
    <PageShell>
      <PageHeader kicker={`${SOURCES.length} sources`} title="Who we follow" plate="rookery">
        A source makes the list for depth (real architecture and tradeoffs), candor (incident reports and
        rejected alternatives), consistency over years, and how often engineers independently recommend it.
      </PageHeader>
      <div className="mt-10 space-y-14">
        {ORDER.map((kind) => (
          <section key={kind}>
            <div className="flex flex-col gap-1 border-b border-dashed border-line-strong pb-3 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="font-serif text-[26px] font-normal tracking-[-0.02em] text-fg">{KIND_LABEL[kind]}</h2>
              <p className="text-[13.5px] text-fg-3">{BLURB[kind]}</p>
            </div>
            <ul className="grid sm:grid-cols-2 sm:gap-x-10">
              {SOURCES.filter((s) => s.kind === kind).map((s) => (
                <li key={s.id} id={s.id} className="border-b border-dashed border-line py-4">
                  <div className="flex items-start justify-between gap-3">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hover-fade inline-flex items-center gap-1 font-serif text-[18px] font-normal text-fg hover:text-accent hover:underline hover:underline-offset-4"
                    >
                      {s.name} <ArrowUpRight className="size-3.5 text-fg-3" />
                    </a>
                    <Link
                      href={`/latest?source=${s.id}`}
                      className="hover-fade shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3 hover:text-fg"
                    >
                      Latest →
                    </Link>
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-fg-2">{s.why}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-fg-3">
                    <LevelMeter level={s.level} />
                    <Dot />
                    <span>{s.fields.map((f) => fieldById[f].short).join(", ")}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
