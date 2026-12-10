"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { LIBRARY } from "@/lib/library";
import { PATHS } from "@/lib/paths";
import { SOURCES } from "@/lib/sources";
import { FIELDS, levelName } from "@/lib/taxonomy";
import { SearchIcon } from "./icons";

type Entry = { id: string; group: string; title: string; meta: string; href: string; hay: string };

const ENTRIES: Entry[] = [
  ...PATHS.map((p) => ({
    id: `path:${p.slug}`,
    group: "Starter paths",
    title: p.title,
    meta: `${p.modules.length} modules · ~${p.weeks} weeks`,
    href: `/paths/${p.slug}`,
    hay: `${p.title} ${p.tagline} ${p.field}`.toLowerCase(),
  })),
  ...FIELDS.map((f) => ({
    id: `field:${f.id}`,
    group: "Fields",
    title: f.name,
    meta: "Browse the library",
    href: `/library?field=${f.id}`,
    hay: `${f.name} ${f.blurb}`.toLowerCase(),
  })),
  ...LIBRARY.map((i) => ({
    id: `item:${i.id}`,
    group: "Library",
    title: i.title,
    meta: `${i.authors.split(",")[0]} · ${i.year} · ${levelName[i.level]}`,
    href: `/library/${i.id}`,
    hay: `${i.title} ${i.authors} ${i.org ?? ""} ${i.year} ${i.summary}`.toLowerCase(),
  })),
  ...SOURCES.map((s) => ({
    id: `source:${s.id}`,
    group: "Sources",
    title: s.name,
    meta: s.why,
    href: `/latest?source=${s.id}`,
    hay: `${s.name} ${s.why}`.toLowerCase(),
  })),
];

const GROUP_ORDER = ["Starter paths", "Fields", "Library", "Sources"];
const ESSENTIAL_IDS = new Set(LIBRARY.filter((i) => i.essential).map((i) => `item:${i.id}`));

export function CommandMenu({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) {
      return ENTRIES.filter(
        (e) => e.group === "Starter paths" || (e.group === "Library" && ESSENTIAL_IDS.has(e.id)),
      ).slice(0, 40);
    }
    const res = words.map((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    const scored = ENTRIES.flatMap((e) => {
      if (!res.every((re) => re.test(e.hay))) return [];
      const t = e.title.toLowerCase();
      const score = res.reduce((s, re) => s + (re.test(t) ? 3 : 1), 0) + (t.startsWith(words[0]) ? 2 : 0);
      return [{ e, score }];
    });
    const best = new Map<string, number>();
    for (const { e, score } of scored) best.set(e.group, Math.max(best.get(e.group) ?? 0, score));
    scored.sort(
      (a, b) =>
        best.get(b.e.group)! - best.get(a.e.group)! ||
        GROUP_ORDER.indexOf(a.e.group) - GROUP_ORDER.indexOf(b.e.group) ||
        b.score - a.score,
    );
    return scored.slice(0, 40).map((x) => x.e);
  }, [q]);

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (e: Entry | undefined) => {
    if (!e) return;
    onClose();
    router.push(e.href);
  };

  let lastGroup = "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0b1221]/55 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="w-full max-w-[620px] overflow-hidden border border-fg bg-surface"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            go(results[active]);
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-dashed border-line px-4">
          <SearchIcon className="shrink-0 text-fg-3" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            placeholder="Search papers, blogs, paths, sources..."
            aria-controls="cmd-results"
            aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
            className="h-14 w-full bg-transparent text-[15px] text-fg placeholder:text-fg-3 focus:outline-none"
          />
          <kbd className="border border-dashed border-line px-1.5 py-0.5 font-mono text-[10.5px] uppercase text-fg-3">esc</kbd>
        </div>
        <div ref={listRef} id="cmd-results" role="listbox" className="max-h-[min(60vh,440px)] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-10 text-center text-[14px] text-fg-3">No matches. Try a field, author or year.</p>
          ) : (
            results.map((r, i) => {
              const header = r.group !== lastGroup ? r.group : null;
              lastGroup = r.group;
              return (
                <div key={r.id}>
                  {header ? (
                    <p className="px-3 pt-3 pb-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">
                      {header}
                    </p>
                  ) : null}
                  <button
                    id={`cmd-${r.id}`}
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(r)}
                    className={`flex w-full flex-col items-start gap-0.5 border-l-2 px-3 py-2.5 text-left ${
                      i === active ? "border-accent-bright bg-surface-2" : "border-transparent"
                    }`}
                  >
                    <span className="line-clamp-1 font-serif text-[16px] font-normal text-fg">{r.title}</span>
                    <span className="line-clamp-1 text-[12.5px] text-fg-3">{r.meta}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
