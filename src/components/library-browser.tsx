"use client";

import { useEffect, useMemo, useState } from "react";
import type { LibraryItem } from "@/lib/library";
import { FIELDS, GOALS, LEVELS, type FieldId, type GoalId, type ItemType, type Level } from "@/lib/taxonomy";
import { Chips, EmptyState, FilterRow, SearchField, Segmented, Select, useFirstPaint } from "./filters";
import { ItemRow } from "./item-row";

export type LibraryFilters = {
  field: FieldId | "all";
  level: Level | "all";
  goal: GoalId | "all";
  type: ItemType | "all";
  sort: "recommended" | "newest" | "oldest" | "shortest";
  essential: boolean;
  q: string;
};

export const DEFAULT_FILTERS: LibraryFilters = {
  field: "all",
  level: "all",
  goal: "all",
  type: "all",
  sort: "recommended",
  essential: false,
  q: "",
};

const LEVEL_ORDER: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };

function matches(item: LibraryItem, q: string) {
  if (!q) return true;
  const hay = `${item.title} ${item.authors} ${item.org ?? ""} ${item.summary} ${item.year}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

export function LibraryBrowser({ items, initial }: { items: LibraryItem[]; initial: LibraryFilters }) {
  const [f, setF] = useState<LibraryFilters>(initial);
  const first = useFirstPaint();
  const set = <K extends keyof LibraryFilters>(k: K, v: LibraryFilters[K]) => setF((p) => ({ ...p, [k]: v }));

  // Keep the URL shareable without triggering navigation.
  useEffect(() => {
    const p = new URLSearchParams();
    (Object.keys(f) as (keyof LibraryFilters)[]).forEach((k) => {
      const v = f[k];
      if (v !== DEFAULT_FILTERS[k]) p.set(k, String(v));
    });
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [f]);

  // Everything except the field filter, so field chips can show live counts.
  const base = useMemo(
    () =>
      items.filter(
        (i) =>
          (f.level === "all" || i.level === f.level) &&
          (f.goal === "all" || i.goals.includes(f.goal)) &&
          (f.type === "all" || i.type === f.type) &&
          (!f.essential || i.essential) &&
          matches(i, f.q.trim()),
      ),
    [items, f.level, f.goal, f.type, f.essential, f.q],
  );

  const results = useMemo(() => {
    const out = base.filter((i) => f.field === "all" || i.fields.includes(f.field));
    const sorted = [...out];
    switch (f.sort) {
      case "newest":
        sorted.sort((a, b) => b.year - a.year);
        break;
      case "oldest":
        sorted.sort((a, b) => a.year - b.year);
        break;
      case "shortest":
        sorted.sort((a, b) => a.minutes - b.minutes);
        break;
      default:
        // Essentials first, then gentlest first, then by field order in data.
        sorted.sort(
          (a, b) =>
            Number(!!b.essential) - Number(!!a.essential) ||
            LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level],
        );
    }
    return sorted;
  }, [base, f.field, f.sort]);

  const fieldOptions = FIELDS.map((x) => ({
    id: x.id,
    label: x.short,
    count: base.filter((i) => i.fields.includes(x.id)).length,
  }));

  const dirty = JSON.stringify({ ...f, sort: "recommended" }) !== JSON.stringify(DEFAULT_FILTERS);

  return (
    <div className="pt-6">
      <div className="flex flex-col gap-4 border-b border-dashed border-line pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchField value={f.q} onChange={(v) => set("q", v)} placeholder="Search titles, authors, ideas…" />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={f.essential}
              onClick={() => set("essential", !f.essential)}
              className={`pressable hover-fade inline-flex h-9 items-center gap-2 border border-dashed px-3.5 text-[13px] ${
                f.essential
                  ? "border-ink bg-ink text-ink-fg"
                  : "border-line bg-surface text-fg-2 hover:border-fg hover:text-fg"
              }`}
            >
              Essentials only
            </button>
            <Select
              label="Sort by"
              value={f.sort}
              onChange={(v) => set("sort", v)}
              options={[
                { id: "recommended", label: "Recommended order" },
                { id: "newest", label: "Newest first" },
                { id: "oldest", label: "Oldest first" },
                { id: "shortest", label: "Shortest read" },
              ]}
            />
          </div>
        </div>
        <FilterRow label="Field">
          <Chips label="Field" value={f.field} options={fieldOptions} onChange={(v) => set("field", v)} />
        </FilterRow>
        <FilterRow label="Experience">
          <Segmented
            label="Experience level"
            value={f.level}
            onChange={(v) => set("level", v)}
            options={[{ id: "all", label: "Any" }, ...LEVELS.map((l) => ({ id: l.id, label: l.name }))]}
          />
        </FilterRow>
        <FilterRow label="Helps you with">
          <div className="flex flex-wrap gap-2">
            <Select
              label="Helps you with"
              value={f.goal}
              onChange={(v) => set("goal", v)}
              options={[{ id: "all", label: "Anything" }, ...GOALS.map((g) => ({ id: g.id, label: g.name }))]}
            />
            <Select
              label="Format"
              value={f.type}
              onChange={(v) => set("type", v)}
              options={[
                { id: "all", label: "Papers, blogs & talks" },
                { id: "paper", label: "Papers" },
                { id: "blog", label: "Blogs & essays" },
                { id: "talk", label: "Talks & courses" },
              ]}
            />
          </div>
        </FilterRow>
      </div>

      <div className="flex items-center justify-between pt-6 pb-1 text-[13px] text-fg-3">
        <span aria-live="polite">
          <span className="tabular-nums text-fg">{results.length}</span> {results.length === 1 ? "reading" : "readings"}
        </span>
        {dirty ? (
          <button type="button" onClick={() => setF(DEFAULT_FILTERS)} className="hover-fade text-fg-2 underline-offset-4 hover:text-fg hover:underline">
            Reset filters
          </button>
        ) : null}
      </div>

      {results.length ? (
        <ul className={first ? "stagger" : undefined}>
          {results.map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
        </ul>
      ) : (
        <div className="pt-4">
          <EmptyState onReset={() => setF(DEFAULT_FILTERS)}>Nothing matches those filters yet.</EmptyState>
        </div>
      )}
    </div>
  );
}
