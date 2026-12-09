"use client";

import { useEffect, useMemo, useState } from "react";
import type { FeedItem } from "@/lib/feed";
import { FIELDS, LEVELS, type FieldId, type Level } from "@/lib/taxonomy";
import { Dot, LevelMeter } from "./bits";
import { Chips, EmptyState, FilterRow, SearchField, Segmented, Select, useFirstPaint } from "./filters";
import { ArrowUpRight } from "./icons";

type Kind = "all" | "blog" | "paper";

export type LatestInitial = { field: FieldId | "all"; level: Level | "all"; kind: Kind; source: string };

const DAY = 86_400_000;

function relative(iso: string, now: number) {
  const d = Math.max(0, now - Date.parse(iso));
  if (d < 3_600_000) return `${Math.max(1, Math.round(d / 60_000))}m ago`;
  if (d < DAY) return `${Math.round(d / 3_600_000)}h ago`;
  if (d < 7 * DAY) return `${Math.round(d / DAY)}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function bucket(iso: string, now: number) {
  const d = now - Date.parse(iso);
  if (d < 2 * DAY) return "Last 48 hours";
  if (d < 7 * DAY) return "This week";
  if (d < 30 * DAY) return "This month";
  return "Earlier";
}

export function LatestBrowser({
  items,
  fetchedAt,
  initial,
  sources,
}: {
  items: FeedItem[];
  fetchedAt: string;
  initial: LatestInitial;
  sources: { id: string; name: string }[];
}) {
  const [field, setField] = useState<FieldId | "all">(initial.field);
  const [level, setLevel] = useState<Level | "all">(initial.level);
  const [kind, setKind] = useState<Kind>(initial.kind);
  const [source, setSource] = useState(initial.source);
  const [q, setQ] = useState("");
  const first = useFirstPaint();
  // Use the fetch time as "now" so server and client render the same text.
  const now = Date.parse(fetchedAt);

  useEffect(() => {
    const p = new URLSearchParams();
    if (field !== "all") p.set("field", field);
    if (level !== "all") p.set("level", level);
    if (kind !== "all") p.set("kind", kind);
    if (source !== "all") p.set("source", source);
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [field, level, kind, source]);

  const base = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter(
      (i) =>
        (level === "all" || i.level === level) &&
        (kind === "all" || i.type === kind) &&
        (source === "all" || i.sourceId === source) &&
        words.every((w) => `${i.title} ${i.summary} ${i.sourceName}`.toLowerCase().includes(w)),
    );
  }, [items, level, kind, source, q]);

  const results = useMemo(
    () => base.filter((i) => field === "all" || i.fields.includes(field)),
    [base, field],
  );

  const groups = useMemo(() => {
    const out: { label: string; items: FeedItem[] }[] = [];
    for (const it of results) {
      const label = bucket(it.date, now);
      const g = out[out.length - 1];
      if (g && g.label === label) g.items.push(it);
      else out.push({ label, items: [it] });
    }
    // Within each period: hand-written posts first, then community-upvoted
    // papers, then raw arXiv preprints (the noisiest signal).
    const rank = (i: FeedItem) => (i.sourceKind !== "papers" ? 0 : i.sourceId === "hf-daily" ? 1 : 2);
    for (const g of out) g.items.sort((a, b) => rank(a) - rank(b) || Date.parse(b.date) - Date.parse(a.date));
    return out;
  }, [results, now]);

  const reset = () => {
    setField("all");
    setLevel("all");
    setKind("all");
    setSource("all");
    setQ("");
  };

  const usedSources = sources.filter((s) => items.some((i) => i.sourceId === s.id));

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-dashed border-line pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchField value={q} onChange={setQ} placeholder="Search the latest…" />
          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              label="Format"
              value={kind}
              onChange={setKind}
              options={[
                { id: "all", label: "Everything" },
                { id: "blog", label: "Blogs" },
                { id: "paper", label: "Papers" },
              ]}
            />
            <Select
              label="Source"
              value={source}
              onChange={setSource}
              options={[{ id: "all", label: "All sources" }, ...usedSources.map((s) => ({ id: s.id, label: s.name }))]}
            />
          </div>
        </div>
        <FilterRow label="Field">
          <Chips
            label="Field"
            value={field}
            onChange={setField}
            options={FIELDS.map((f) => ({ id: f.id, label: f.short, count: base.filter((i) => i.fields.includes(f.id)).length }))}
          />
        </FilterRow>
        <FilterRow label="Experience">
          <Segmented
            label="Experience level"
            value={level}
            onChange={setLevel}
            options={[{ id: "all", label: "Any" }, ...LEVELS.map((l) => ({ id: l.id, label: l.name }))]}
          />
        </FilterRow>
      </div>

      <p className="pt-6 text-[13px] text-fg-3" aria-live="polite">
        <span className="tabular-nums text-fg">{results.length}</span> new posts and papers
      </p>

      {results.length === 0 ? (
        <div className="pt-4">
          <EmptyState onReset={reset}>Nothing new here yet. Try another field or source.</EmptyState>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.label} className="pt-6">
            <h2 className="sticky top-[65px] z-10 -mx-4 border-b border-dashed border-line bg-bg/95 px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3 backdrop-blur-sm sm:mx-0 sm:px-0 max-md:top-[101px]">
              {g.label}
            </h2>
            <ul className={first ? "stagger" : undefined}>
              {g.items.map((it) => (
                <li key={it.id} className="row-link relative border-t border-dashed border-line py-4 first:border-t-0">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-fg-3">
                    <span className="text-fg">{it.sourceName}</span>
                    <Dot />
                    <time dateTime={it.date} className="tabular-nums">
                      {relative(it.date, now)}
                    </time>
                    {it.type === "paper" ? (
                      <>
                        <Dot />
                        <span className="uppercase tracking-[0.08em] text-fg-2">Paper</span>
                      </>
                    ) : null}
                    {typeof it.upvotes === "number" && it.upvotes > 0 ? (
                      <>
                        <Dot />
                        <span className="tabular-nums text-fg-2">▲ {it.upvotes}</span>
                      </>
                    ) : null}
                  </p>
                  <h3 className="mt-1.5 font-serif text-[20px] font-normal leading-snug tracking-[-0.015em] text-fg sm:text-[21px]">
                    <a
                      href={it.url}
                      target="_blank"
                      rel="noreferrer"
                      className="row-title after:absolute after:inset-0 after:content-['']"
                    >
                      {it.title}
                    </a>
                    <ArrowUpRight className="ml-1 inline size-3.5 align-[-1px] text-fg-3" />
                  </h3>
                  {it.summary ? (
                    <p className="mt-1.5 line-clamp-2 max-w-[72ch] text-[14px] leading-relaxed text-fg-2">{it.summary}</p>
                  ) : null}
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-fg-3">
                    <LevelMeter level={it.level} />
                    <Dot />
                    <span>{it.fields.map((f) => FIELDS.find((x) => x.id === f)?.short).join(", ")}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
