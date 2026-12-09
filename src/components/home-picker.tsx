"use client";

import Link from "next/link";
import { LIBRARY } from "@/lib/library";
import { pathForField, pathItemIds } from "@/lib/paths";
import { usePrefs } from "@/lib/store";
import { FIELDS, fieldById, type FieldId, type Level } from "@/lib/taxonomy";
import { Plate } from "./art";
import { Kicker, formatMinutes } from "./bits";
import { ArrowRight } from "./icons";
import { PathProgress } from "./path-progress";

const LEVEL_ORDER: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };
const LEVEL_PHRASE: { id: Level; label: string; tab: string }[] = [
  { id: "beginner", label: "just starting out", tab: "Just starting" },
  { id: "intermediate", label: "comfortable building things", tab: "Building things" },
  { id: "advanced", label: "experienced", tab: "Experienced" },
];

function InlineSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const current = options.find((o) => o.id === value)?.label ?? "";
  const cut = current.lastIndexOf(" ");
  const head = cut > 0 ? current.slice(0, cut) : "";
  const tail = cut > 0 ? current.slice(cut + 1) : current;
  return (
    <label className="group relative inline cursor-pointer has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-4 has-[select:focus-visible]:outline-accent">
      <span className="hover-fade text-accent underline decoration-accent/50 decoration-1 underline-offset-[7px] group-hover:decoration-accent">
        {head ? `${head} ` : ""}
        <span className="whitespace-nowrap">
          {tail}
          <svg aria-hidden width="13" height="13" viewBox="0 0 10 10" className="ml-1 inline align-middle text-accent">
            <path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
          </svg>
        </span>
      </span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function HomePicker() {
  const [prefs, setPrefs] = usePrefs();
  const field = (FIELDS.some((f) => f.id === prefs.field) ? prefs.field : "distributed-systems") as FieldId;
  const level = (["beginner", "intermediate", "advanced"].includes(prefs.level) ? prefs.level : "beginner") as Level;
  const path = pathForField(field);
  const levelIdx = LEVEL_ORDER[level];

  const inField = LIBRARY.filter((i) => i.fields.includes(field));
  const picks = inField
    .map((i) => {
      const gap = LEVEL_ORDER[i.level] - levelIdx;
      const fit = gap === 0 ? 3 : gap === -1 ? 2 : gap === 1 ? 1 : 0;
      return { i, score: fit * 2 + (i.essential ? 1.5 : 0) + (i.fields[0] === field ? 1 : 0) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.i);

  return (
    <section id="start" className="paper-grain scroll-mt-16">
      <div className="relative z-10 mx-auto max-w-[1296px] border-x border-dashed border-line px-5 py-20 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-[1160px]">
          <Kicker>Start here</Kicker>
          <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-fg sm:text-[50px]">
            Your first reading list, in order.
          </h2>

          <div className="mt-12 border border-line">
            <div className="grid lg:grid-cols-2">
              {/* Left: sentence picker on textured stock */}
              <div className="relative overflow-hidden bg-surface-2">
                <span aria-hidden className="guilloche absolute inset-y-0 left-0 w-10 opacity-70 [mask-image:linear-gradient(90deg,#000,transparent)]" />
                <div className="relative flex h-full flex-col px-7 py-10 sm:px-14 sm:py-14">
                  <p className="font-mono text-[10.5px] tracking-[0.14em] text-fg-3 uppercase">Tell us where you are</p>
                  <p className="mt-4 font-serif text-[30px] font-normal leading-[1.18] tracking-[-0.025em] text-fg sm:text-[36px]">
                    I&apos;m{" "}
                    <InlineSelect
                      label="Your experience"
                      value={level}
                      options={LEVEL_PHRASE}
                      onChange={(v) => setPrefs({ level: v })}
                    />{" "}
                    and I want to learn{" "}
                    <InlineSelect
                      label="Field"
                      value={field}
                      options={FIELDS.map((f) => ({ id: f.id, label: f.name }))}
                      onChange={(v) => setPrefs({ field: v })}
                    />
                    .
                  </p>
                  {path ? (
                    <>
                      <p className="mt-6 max-w-[44ch] text-[15.5px] leading-relaxed text-fg-2">{path.tagline}</p>
                      <div className="mt-auto pt-10">
                        <div className="max-w-[380px]">
                          <PathProgress ids={pathItemIds(path)} size="sm" />
                        </div>
                        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                          <Link
                            href={`/paths/${path.slug}`}
                            className="btn-ink pressable hover-fade inline-flex h-12 items-center justify-center gap-2 px-7 font-serif text-[15.5px] font-normal hover:opacity-90"
                          >
                            Open the path <ArrowRight className="size-3.5" />
                          </Link>
                          <Link
                            href={`/library?field=${field}`}
                            className="hover-fade font-mono text-[11px] tracking-[0.12em] text-fg-2 uppercase hover:text-fg"
                          >
                            All {inField.length} in {fieldById[field].short} →
                          </Link>
                        </div>
                      </div>
                    </>
                  ) : null}
                </div>
              </div>

              {/* Right: the path as a scanned sheet over a cyanotype plate */}
              <Plate
                name="chicago-dark"
                position="62% 40%"
                className="min-h-[600px] border-t border-line lg:border-t-0 lg:border-l"
              >
                <div key={`${field}-${level}`} className="absolute inset-4 sm:inset-8">
                  <div className="relative h-full overflow-hidden border border-[#aeeeda]/30 bg-[#041214]/45 backdrop-blur-[1.5px]">
                    <div className="m-2 h-[calc(100%-1rem)] border border-dashed border-[#aeeeda]/20 px-5 py-5 sm:px-7 sm:py-6">
                      <dl className="grid grid-cols-[88px_1fr] gap-y-1.5 font-mono text-[10.5px] tracking-[0.12em] uppercase">
                        <dt className="text-[#aeeeda]/50">Path:</dt>
                        <dd className="truncate text-[#e8f2f3]/85">{fieldById[field].name}</dd>
                        <dt className="text-[#aeeeda]/50">Modules:</dt>
                        <dd className="text-[#e8f2f3]/85 tabular-nums">
                          {path?.modules.length ?? 0} · ~{path?.weeks ?? 0} weeks
                        </dd>
                        <dt className="text-[#aeeeda]/50">Matched:</dt>
                        <dd className="text-[#e8f2f3]/85">{LEVEL_PHRASE[levelIdx].tab}</dd>
                      </dl>

                      {path ? (
                        <ol className="mt-5 space-y-1 text-[14px] text-[#e8f2f3]/80">
                          {path.modules.map((m, i) => (
                            <li key={m.title} className="flex gap-3">
                              <span className="font-mono text-[11px] text-[#aeeeda]/55 tabular-nums">0{i + 1}</span>
                              <span className="truncate">{m.title}</span>
                            </li>
                          ))}
                        </ol>
                      ) : null}

                      <p className="mt-6 font-mono text-[10px] tracking-[0.14em] text-[#aeeeda]/55 uppercase">Read these first</p>
                      <ul className="mt-2 space-y-2.5">
                        {picks.map((i) => (
                          <li key={i.id} className="row-link relative">
                            <Link
                              href={`/library/${i.id}`}
                              className="row-title block font-serif text-[17px] leading-snug tracking-[-0.01em] text-white after:absolute after:inset-0"
                            >
                              <span className="bg-[#aeeeda]/12 box-decoration-clone px-1 outline outline-1 outline-[#aeeeda]/30">
                                {i.title}
                              </span>
                            </Link>
                            <p className="mt-1 pl-1 font-mono text-[10.5px] tracking-[0.06em] text-[#e8f2f3]/45">
                              {i.year} · {formatMinutes(i.minutes)}
                              {i.essential ? <span className="ml-2 text-[#d39a8f]">· Essential</span> : null}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {/* Scanning rule */}
                    <span
                      aria-hidden
                      className="scan-line pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-[#aeeeda] shadow-[0_0_24px_4px_rgba(174,238,218,0.45)]"
                    />
                  </div>
                </div>
              </Plate>
            </div>

            {/* Level tabs */}
            <div role="tablist" aria-label="Experience level" className="relative grid grid-cols-3 border-t border-line">
              <span
                aria-hidden
                className="absolute inset-y-0 w-1/3 bg-ink transition-transform duration-500 ease-[var(--ease-in-out)]"
                style={{ transform: `translateX(${levelIdx * 100}%)` }}
              />
              {LEVEL_PHRASE.map((l, i) => (
                <button
                  key={l.id}
                  type="button"
                  role="tab"
                  aria-selected={i === levelIdx}
                  onClick={() => setPrefs({ level: l.id })}
                  className={`relative h-16 font-serif text-[15px] tracking-[-0.01em] transition-colors duration-300 sm:text-[17px] ${
                    i ? "border-l border-line" : ""
                  } ${i === levelIdx ? "text-ink-fg" : "text-fg hover:bg-surface-2"}`}
                >
                  {l.tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
