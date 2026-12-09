import Link from "next/link";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import { Barcode, MetaRow, Plate } from "@/components/art";
import { EssentialStamp, Kicker, LevelMeter, formatMinutes } from "@/components/bits";
import { HeroStack } from "@/components/hero-stack";
import { HomePicker } from "@/components/home-picker";
import { HowItWorks } from "@/components/how-it-works";
import { ArrowRight } from "@/components/icons";
import { getLatest } from "@/lib/feed";
import { LIBRARY, libraryById } from "@/lib/library";
import { PATHS } from "@/lib/paths";
import { KIND_LABEL, SOURCES, type SourceKind } from "@/lib/sources";
import { FIELDS, fieldById } from "@/lib/taxonomy";

/** One canonical pick per field: the shelf everyone should have read. */
const CANON = [
  "lamport-clocks",
  "attention",
  "mapreduce",
  "the-log",
  "dynamo",
  "bitter-lesson",
  "complex-systems-fail",
  "trusting-trust",
  "no-silver-bullet",
].map((id) => libraryById[id]);

/* ───────────── Small shared frame ───────────── */

function Frame({
  children,
  className = "",
  rails = "border-line",
}: {
  children: ReactNode;
  className?: string;
  rails?: string;
}) {
  return (
    <div className={`relative z-10 mx-auto max-w-[1296px] border-x border-dashed px-5 sm:px-10 ${rails} ${className}`}>
      <div className="mx-auto max-w-[1160px]">{children}</div>
    </div>
  );
}

function SectionLink({ href, children, inverted = false }: { href: string; children: ReactNode; inverted?: boolean }) {
  return (
    <Link
      href={href}
      className={`hover-fade inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] uppercase ${
        inverted ? "text-white/60 hover:text-white" : "text-fg-2 hover:text-fg"
      }`}
    >
      {children} <ArrowRight className="size-3.5" />
    </Link>
  );
}

/* ───────────── Live wire ───────────── */

function relativeDay(iso: string, now: number) {
  const d = Math.max(0, now - Date.parse(iso));
  const h = Math.round(d / 3_600_000);
  if (h < 1) return "now";
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

async function WireList() {
  const feed = await getLatest();
  const now = Date.parse(feed.fetchedAt);
  const perSource = new Map<string, number>();
  const blogs = feed.items
    .filter((i) => i.sourceKind !== "papers")
    .filter((i) => {
      const n = perSource.get(i.sourceId) ?? 0;
      if (n >= 1) return false;
      perSource.set(i.sourceId, n + 1);
      return true;
    })
    .slice(0, 5);
  const topPaper = feed.items
    .filter((i) => i.sourceId === "hf-daily")
    .sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0))[0];
  const picks = topPaper ? [...blogs, topPaper] : blogs;

  if (!picks.length) {
    return (
      <p className="border-t border-line py-8 text-[15px] text-fg-2">
        The wire is quiet for a moment. The {LIBRARY.length}-entry library is still right here while we retry.
      </p>
    );
  }
  return (
    <ul className="border-t border-line">
      {picks.map((it) => (
        <li key={it.id} className="index-row row-link relative border-b border-line">
          <span aria-hidden className="index-fill absolute inset-0 bg-surface" />
          <div className="relative grid gap-x-6 gap-y-1.5 py-5 md:grid-cols-[88px_170px_minmax(0,1fr)_150px] md:items-baseline">
            <time dateTime={it.date} className="font-mono text-[11px] tracking-[0.08em] text-fg-3 uppercase tabular-nums">
              {relativeDay(it.date, now)}
            </time>
            <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-fg uppercase">
              <span className="inline-block size-[5px] shrink-0 bg-oxide" aria-hidden />
              <span className="truncate">{it.sourceName}</span>
            </span>
            <a
              href={it.url}
              target="_blank"
              rel="noreferrer"
              className="row-title font-serif text-[20px] leading-snug tracking-[-0.015em] text-fg after:absolute after:inset-0"
            >
              {it.title}
            </a>
            <span className="font-mono text-[10.5px] tracking-[0.1em] text-fg-3 uppercase md:text-right">
              {it.fields.map((f) => fieldById[f].short).join(" · ")}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function WireSkeleton() {
  return (
    <ul className="border-t border-line" aria-busy="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="grid gap-6 border-b border-line py-6 md:grid-cols-[88px_170px_minmax(0,1fr)_150px]">
          <div className="h-3 w-12 bg-surface-2" />
          <div className="h-3 w-28 bg-surface-2" />
          <div className="h-5 w-[80%] bg-surface-2" />
          <div className="h-3 w-20 bg-surface-2" />
        </li>
      ))}
    </ul>
  );
}

/* ───────────── The catalog cabinet ───────────── */

const WALL = { t: 54, s: 76, b: 48 };

function Cabinet() {
  const drawers = [
    ...FIELDS.map((f, idx) => ({
      href: `/library?field=${f.id}`,
      code: String(idx + 1).padStart(2, "0"),
      label: f.name,
      count: LIBRARY.filter((i) => i.fields.includes(f.id)).length,
    })),
    { href: "/library", code: "ALL", label: "The whole library", count: LIBRARY.length },
  ];
  const cols = [drawers.slice(0, 5), drawers.slice(5)];

  const wall = (shade: string): CSSProperties => ({
    backgroundImage: `var(--guilloche), ${shade}`,
    backgroundSize: "26px 26px, auto",
  });

  return (
    <div>
      <div className="grid grid-cols-2 border-y border-dashed border-line font-mono text-[11px] tracking-[0.14em] text-fg-3 uppercase">
        <span className="px-3 py-2.5">The catalog {"//"} 9 fields</span>
        <span className="border-l border-dashed border-line px-3 py-2.5 text-right sm:text-left">
          {LIBRARY.length} readings · {LIBRARY.filter((i) => i.essential).length} essential
        </span>
      </div>

      {/* Desktop: neatly aligned drawers inside a crisp one-point-perspective cabinet */}
      <div className="relative hidden h-[476px] border-x border-b border-dashed border-line md:block">
        <div
          className="absolute inset-0 bg-surface-3"
          style={{
            ...wall("linear-gradient(180deg, rgba(4,18,20,.18), rgba(4,18,20,.06))"),
            clipPath: `polygon(0 0, 100% 0, calc(100% - ${WALL.s}px) ${WALL.t}px, ${WALL.s}px ${WALL.t}px)`,
          }}
        />
        <div
          className="absolute inset-0 bg-surface-3"
          style={{
            ...wall("linear-gradient(90deg, rgba(4,18,20,.1), rgba(4,18,20,.03))"),
            clipPath: `polygon(0 0, ${WALL.s}px ${WALL.t}px, ${WALL.s}px calc(100% - ${WALL.b}px), 0 100%)`,
          }}
        />
        <div
          className="absolute inset-0 bg-surface-3"
          style={{
            ...wall("linear-gradient(270deg, rgba(4,18,20,.1), rgba(4,18,20,.03))"),
            clipPath: `polygon(100% 0, 100% 100%, calc(100% - ${WALL.s}px) calc(100% - ${WALL.b}px), calc(100% - ${WALL.s}px) ${WALL.t}px)`,
          }}
        />
        <div
          className="absolute inset-0 bg-surface-3"
          style={{
            ...wall("linear-gradient(0deg, rgba(4,18,20,.14), rgba(4,18,20,.04))"),
            clipPath: `polygon(${WALL.s}px calc(100% - ${WALL.b}px), calc(100% - ${WALL.s}px) calc(100% - ${WALL.b}px), 100% 100%, 0 100%)`,
          }}
        />
        {/* Recessed back wall with crisp architectural seam */}
        <div
          className="absolute border border-line-strong/60 bg-surface-2 shadow-[inset_0_10px_24px_rgba(4,18,20,0.08)]"
          style={{ top: WALL.t, bottom: WALL.b, left: WALL.s, right: WALL.s }}
        >
          <span className="absolute inset-y-0 left-1/2 border-l border-dashed border-line-strong/60" />
        </div>
        {/* Evenly aligned drawers */}
        <div
          className="absolute grid grid-cols-2 content-center gap-x-8 px-7"
          style={{ top: WALL.t, bottom: WALL.b, left: WALL.s, right: WALL.s }}
        >
          {cols.map((col, c) => (
            <ul key={c} className="flex flex-col gap-3">
              {col.map((d) => (
                <li key={d.href}>
                  <Link
                    href={d.href}
                    className="drawer group relative flex h-[54px] items-center justify-between gap-4 border border-line-strong/80 bg-surface px-4"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="w-6 shrink-0 font-mono text-[10px] tracking-[0.1em] text-fg-3 tabular-nums">
                        {d.code}
                      </span>
                      <span className="drawer-label hover-fade truncate font-mono text-[12.5px] tracking-[0.05em] text-fg uppercase">
                        {d.label}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2.5 font-mono text-[11px] text-fg-3 tabular-nums transition-colors group-hover:text-accent">
                      {d.count}
                      <span className="inline-flex gap-[2px]" aria-hidden>
                        <span className="block h-3 w-[2px] bg-line-strong transition-colors group-hover:bg-accent" />
                        <span className="block h-3 w-[2px] bg-line-strong/55 transition-colors group-hover:bg-accent/60" />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Mobile: plain drawer stack */}
      <ul className="flex flex-col gap-2.5 py-6 md:hidden">
        {drawers.map((d) => (
          <li key={d.href}>
            <Link
              href={d.href}
              className="drawer flex h-[52px] items-center justify-between border border-line-strong/80 bg-surface px-4"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="w-6 shrink-0 font-mono text-[10px] tracking-[0.1em] text-fg-3 tabular-nums">
                  {d.code}
                </span>
                <span className="drawer-label truncate font-mono text-[12px] tracking-[0.05em] text-fg uppercase">
                  {d.label}
                </span>
              </span>
              <span className="font-mono text-[11px] text-fg-3 tabular-nums">{d.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────── Source constellation ───────────── */

function Constellation() {
  const kinds: SourceKind[] = ["company", "lab", "individual", "papers"];
  const byId = Object.fromEntries(SOURCES.map((s) => [s.id, s]));
  const tiles = [
    { label: KIND_LABEL.company, meta: `${SOURCES.filter((s) => s.kind === kinds[0]).length} teams`, pos: "left-[12%] top-[2%]", glyph: "grid" },
    { label: byId.cloudflare?.name ?? "Cloudflare", meta: "Outage reports", pos: "left-[40%] top-[-4%]", glyph: "bolt" },
    { label: KIND_LABEL.lab, meta: `${SOURCES.filter((s) => s.kind === kinds[1]).length} labs`, pos: "right-[8%] top-[4%]", glyph: "flask" },
    { label: byId.danluu?.name ?? "Dan Luu", meta: "Independent", pos: "left-[0%] top-[36%]", glyph: "pen" },
    { label: KIND_LABEL.individual, meta: `${SOURCES.filter((s) => s.kind === kinds[2]).length} writers`, pos: "right-[0%] top-[38%]", glyph: "pen" },
    { label: byId.deepmind?.name ?? "DeepMind", meta: "Research", pos: "left-[13%] bottom-[2%]", glyph: "flask" },
    { label: KIND_LABEL.papers, meta: `${SOURCES.filter((s) => s.kind === kinds[3]).length} feeds`, pos: "left-[42%] bottom-[-6%]", glyph: "page" },
    { label: byId["hf-daily"]?.name ?? "HF Daily Papers", meta: "Top voted", pos: "right-[9%] bottom-[4%]", glyph: "page" },
  ];
  const Glyph = ({ g }: { g: string }) => (
    <svg viewBox="0 0 12 12" className="size-3 text-fg-2" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
      {g === "grid" && <path d="M1.5 1.5h4v4h-4zM6.5 6.5h4v4h-4zM6.5 1.5h4v4h-4z" />}
      {g === "bolt" && <path d="M7 1 2.5 7H6l-1 4 4.5-6H6z" />}
      {g === "flask" && <path d="M4.5 1.5h3M5 1.5v3L2 10.5h8L7 4.5v-3" />}
      {g === "pen" && <path d="m2 10 .6-2.4L8 2.2l1.8 1.8-5.4 5.4zM7 3.2 8.8 5" />}
      {g === "page" && <path d="M2.5 1.5h4.5l2.5 2.5v6.5h-7zM7 1.5V4h2.5" />}
    </svg>
  );
  return (
    <div aria-hidden className="relative mx-auto h-[400px] w-full max-w-[560px]">
      <div className="guilloche absolute top-1/2 left-1/2 size-[250px] -translate-x-1/2 -translate-y-1/2 bg-surface-2/60" />
      <div className="absolute top-1/2 left-1/2 size-[188px] -translate-x-1/2 -translate-y-1/2 border border-dashed border-line-strong bg-surface p-2.5">
        <Plate
          name="chicago"
          position="70% 38%"
          sizes="170px"
          className="h-full w-full"
          windows={[{ x: 52, y: 54, w: 36, h: 32, tone: "verdi" }, { x: 12, y: 14, w: 16, h: 16, tone: "oxide" }]}
        />
      </div>
      {tiles.map((t) => (
        <div
          key={t.label}
          className={`absolute flex size-[104px] flex-col justify-between border border-dashed border-line-strong bg-surface-3/85 p-2.5 backdrop-blur-[1px] ${t.pos}`}
        >
          <Glyph g={t.glyph} />
          <div>
            <p className="font-serif text-[13.5px] leading-tight text-fg">{t.label}</p>
            <p className="mt-0.5 font-mono text-[9px] tracking-[0.1em] text-fg-3 uppercase">{t.meta}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────────── Page ───────────── */

export default function Home() {
  const essentials = LIBRARY.filter((i) => i.essential).length;
  const [first, second, ...rest] = CANON;

  const tiers = [
    {
      level: "beginner",
      label: "First papers",
      gain: "Read landmark CS papers without a PhD and build core mental models from scratch.",
      n: LIBRARY.filter((i) => i.level === "beginner").length,
      bar: "bg-verdi",
    },
    {
      level: "intermediate",
      label: "System judgment",
      gain: "Make sharper architecture tradeoffs by studying real scale write-ups and classic designs.",
      n: LIBRARY.filter((i) => i.level === "intermediate").length,
      bar: "bg-[#3fb7b0]",
    },
    {
      level: "advanced",
      label: "Research depth",
      gain: "Work through dense primary papers and incident reports with key ideas mapped ahead of time.",
      n: LIBRARY.filter((i) => i.level === "advanced").length,
      bar: "bg-[#012a30] outline outline-1 outline-[#aeeeda]/25",
    },
  ] as const;

  const pillars = [
    {
      n: "01",
      title: "Approachable before page one",
      body: "Papers are written for peers, not newcomers. Every entry opens with plain-language context, why it matters, and key ideas so you never bounce off the abstract.",
    },
    {
      n: "02",
      title: "Order instead of a link dump",
      body: "Reading lists usually hand you a hundred URLs and wish you luck. brogo sequences each field from gentlest introduction to foundational paper.",
    },
    {
      n: "03",
      title: "Built so the concepts stick",
      body: "Skimming fades in a week. Starter modules pair every two or three readings with a small implementation project you can actually build.",
    },
  ];

  return (
    <>
      {/* ═════════ 1 · Hero: the archive in perspective ═════════ */}
      <section className="paper-grain overflow-hidden">
        <div className="relative z-10 mx-auto max-w-[1296px] border-x border-dashed border-line">
          <span aria-hidden className="absolute inset-y-0 left-[15%] hidden border-l border-dashed border-line lg:block" />
          <span aria-hidden className="absolute inset-y-0 right-[15%] hidden border-l border-dashed border-line lg:block" />

          <div className="fade-in relative px-5 pt-20 text-center sm:pt-28">
            <h1 className="mx-auto max-w-[900px] font-serif text-[46px] font-normal leading-[0.98] tracking-[-0.04em] text-balance text-fg sm:text-[82px]">
              Read what shaped engineering, without getting lost.
            </h1>
            <p className="mx-auto mt-7 max-w-[58ch] text-[16.5px] leading-[1.6] text-fg-2">
              The ideas that make you a stronger engineer live in landmark papers and real engineering blogs, not
              short tutorials. brogo turns them into guided reading paths with plain-language explainers and build
              exercises, plus one quiet hourly feed so you stay current.
            </p>
            <div className="mt-10 flex flex-col items-center gap-5">
              <a
                href="#start"
                className="btn-ink pressable hover-fade inline-flex h-[54px] min-w-[260px] items-center justify-center px-8 font-serif text-[17px] font-normal tracking-[-0.01em] hover:opacity-90"
              >
                Build your reading path
              </a>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                <a
                  href="#why"
                  className="hover-fade font-mono text-[11px] tracking-[0.12em] text-fg-2 uppercase underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg"
                >
                  Why it was built
                </a>
                <a
                  href="#how"
                  className="hover-fade font-mono text-[11px] tracking-[0.12em] text-fg-2 uppercase underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg"
                >
                  How brogo works
                </a>
              </div>
            </div>
          </div>

          <div className="relative mt-8 sm:-mt-2">
            <HeroStack />
          </div>
        </div>

        {/* Meta strip · barcode · value outcomes */}
        <div className="relative z-10 border-t border-dashed border-line">
          <div className="mx-auto max-w-[1296px] border-x border-dashed border-line px-5 py-4 sm:px-6">
            <MetaRow />
          </div>
        </div>
        <Barcode seed={11} className="relative z-10 block h-5 w-full" />
        <div className="relative z-10 border-b border-dashed border-line">
          <div className="mx-auto grid max-w-[1296px] divide-y divide-dashed divide-line border-x border-dashed border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              [
                "Plain words first",
                `${LIBRARY.length} landmark papers and posts, each explained before you open the original.`,
              ],
              [
                "Learn by building",
                `${PATHS.length} ordered starter paths where every module ends in a working build project.`,
              ],
              [
                "Signal, not noise",
                `${SOURCES.length} engineering teams and labs distilled into one quiet hourly wire.`,
              ],
            ].map(([title, desc], idx) => (
              <div key={title} className="px-6 py-8 sm:px-10 sm:py-10">
                <p className="font-mono text-[10.5px] tracking-[0.14em] text-fg-3 uppercase tabular-nums">
                  0{idx + 1} {"//"} What you get
                </p>
                <p className="mt-3 font-serif text-[28px] leading-[1.08] font-normal tracking-[-0.025em] text-fg sm:text-[32px]">
                  {title}
                </p>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-fg-2">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ 2 · Why brogo was built + the catalog cabinet ═════════ */}
      <section id="why" className="paper-grain scroll-mt-16">
        <Frame className="pt-20 sm:pt-28">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Kicker>Why it was built</Kicker>
              <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-fg sm:text-[50px]">
                Tutorials expire. Primary sources are hard to enter.
              </h2>
            </div>
            <div className="space-y-4 text-[16px] leading-[1.65] text-fg-2 lg:pt-12">
              <p>
                The concepts that genuinely level up your engineering judgment, like consensus, storage engines,
                failure modes and transformers, rarely live in quick blog tutorials. They sit in decades-old research
                papers written for specialists and deep architecture posts scattered across fifty company sites.
              </p>
              <p>
                Beginners don&apos;t know what to read first, and experienced engineers don&apos;t have time to check
                fifty tabs every week. We built brogo to solve both: a small, opinionated reading room that makes
                classic writing approachable and filters new engineering posts down to what is worth your time.
              </p>
            </div>
          </div>

          <ol className="mt-14 grid divide-y divide-dashed divide-line border-t border-dashed border-line md:grid-cols-3 md:divide-x md:divide-y-0">
            {pillars.map((p) => (
              <li key={p.n} className="py-7 md:px-7 md:first:pl-0 md:last:pr-0">
                <p className="font-mono text-[10.5px] tracking-[0.14em] text-fg-3 uppercase tabular-nums">{p.n}</p>
                <h3 className="mt-2.5 font-serif text-[23px] leading-snug font-normal tracking-[-0.02em] text-fg">
                  {p.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-fg-2">{p.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8">
            <Cabinet />
          </div>
        </Frame>
      </section>

      {/* Perspective floor into the cyanotype band */}
      <div aria-hidden className="floor-drop" />

      {/* ═════════ 3 · Cyanotype: what you gain ═════════ */}
      <section className="cyan-weave">
        <div className="relative z-10 mx-auto max-w-[1296px] px-5 pt-14 sm:px-10 sm:pt-20">
          <div className="mx-auto max-w-[1160px] border border-white/10 bg-[#002d33]/30 p-7 sm:p-12">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
              <div className="flex flex-col">
                <Kicker inverted>What you gain</Kicker>
                <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-white sm:text-[46px]">
                  Durable mental models, at your depth.
                </h2>
                <p className="mt-5 max-w-[40ch] text-[15.5px] leading-relaxed text-white/75">
                  Whether you have never finished a CS paper or you already design production systems, you walk away
                  with first-principles understanding that outlasts any framework cycle.
                </p>
                <div aria-hidden className="guilloche-dark mt-10 hidden min-h-[140px] flex-1 lg:block" />
              </div>

              <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-3 sm:gap-6">
                {tiers.map((t) => {
                  const bars = Math.max(3, Math.round(t.n / 4.5));
                  return (
                    <Link
                      key={t.level}
                      href={`/library?level=${t.level}`}
                      className="group relative flex h-full min-h-[360px] flex-col justify-end border-x border-dashed border-white/22 px-3.5 pt-4 pb-0 transition-colors hover:border-white/50 sm:px-4"
                    >
                      <p className="font-mono text-[10px] tracking-[0.14em] text-verdi/85 uppercase">{t.level}</p>
                      <p className="mt-1.5 font-serif text-[22px] leading-tight font-normal tracking-[-0.02em] text-white sm:text-[24px]">
                        {t.label}
                      </p>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">{t.gain}</p>
                      <div className="mt-5 flex flex-col gap-[6px]">
                        {Array.from({ length: bars }).map((_, i) => (
                          <span
                            key={i}
                            className={`bar-weave block h-[13px] w-full transition-opacity duration-300 group-hover:opacity-100 sm:h-[15px] ${t.bar} ${
                              i < bars - 1 ? "opacity-90" : ""
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-4 border-t border-dashed border-white/22 py-3 font-mono text-[10px] tracking-[0.12em] text-white/75 uppercase tabular-nums">
                        {t.n} readings · Explore →
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-14 grid gap-10 border-t border-dashed border-white/15 pt-10 md:grid-cols-2 md:gap-16">
              <div>
                <h3 className="flex items-center gap-2.5 font-serif text-[23px] font-normal tracking-[-0.015em] text-white">
                  <svg viewBox="0 0 16 16" className="size-4 text-verdi" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
                    <path d="M3 1.5h7l3 3v10H3zM10 1.5v3h3M5.5 9l2 2 3.5-4" />
                  </svg>
                  Knowledge that compounds
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-white/75">
                  Every entry earns its place through conference test-of-time awards (SIGOPS, VLDB, FOCS, NeurIPS),
                  independent university syllabi like MIT 6.5840 and CMU 15-445, or years of candid architecture
                  writing, so the hours you invest keep paying off years from now.
                </p>
              </div>
              <div>
                <h3 className="flex items-center gap-2.5 font-serif text-[23px] font-normal tracking-[-0.015em] text-white">
                  <svg viewBox="0 0 16 16" className="size-4 text-verdi" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
                    <circle cx="8" cy="8" r="6.5" />
                    <path d="M8 4.5 11.5 8 8 11.5 4.5 8z" />
                  </svg>
                  Private progress, zero friction
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-white/75">
                  Bookmark readings for later, check off finished papers, and track every starter path right in your
                  browser. No sign-up wall, no engagement algorithm, and no inbox noise.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Thinning stripes into the carbon band */}
        <div aria-hidden className="relative z-10 mt-20 flex flex-col bg-[#041214] sm:mt-28">
          {[11, 8, 7, 6, 5, 4, 3, 3, 2, 1].map((h, i) => (
            <div key={i} className="bar-weave bg-[#0b6670]" style={{ height: h, marginBottom: 3 + i * 1.6 }} />
          ))}
        </div>
      </section>

      {/* ═════════ 4 · Carbon: how brogo works ═════════ */}
      <HowItWorks />

      {/* ═════════ 5 · Start here (interactive) ═════════ */}
      <HomePicker />

      {/* ═════════ 6 · The canon ═════════ */}
      <section className="paper-grain border-t border-dashed border-line">
        <Frame className="py-20 sm:py-28">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <Kicker>Inside the library · The canon</Kicker>
              <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-fg sm:text-[50px]">
                Nine landmark reads to see the bar.
              </h2>
              <p className="mt-4 max-w-[54ch] text-[15.5px] leading-relaxed text-fg-2">
                Open any entry below to see how brogo breaks down a classic into plain words, key takeaways, and a
                concrete build exercise.
              </p>
            </div>
            <SectionLink href="/library?essential=true">All {essentials} essentials</SectionLink>
          </div>

          <div className="mt-12 grid items-stretch gap-6 md:grid-cols-2">
            {[first, second].map((i, n) => (
              <Link
                key={i.id}
                href={`/library/${i.id}`}
                className="group flex h-full flex-col drop-shadow-[0_12px_22px_rgba(4,18,20,0.12)] transition-[filter,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:drop-shadow-[0_18px_30px_rgba(4,18,20,0.18)] dark:drop-shadow-[0_16px_28px_rgba(0,0,0,0.55)]"
              >
                {/* Outer 1px border shell that follows the 45° dog-ear silhouette */}
                <div className="folio flex flex-1 bg-line-strong/90 p-px transition-colors duration-150 [--fold:28px] group-hover:bg-accent">
                  <div className="folio relative flex min-h-[340px] flex-1 flex-col overflow-hidden bg-surface p-7 [--fold:27px] sm:p-9">
                    <span
                      aria-hidden
                      className="absolute top-0 right-0 size-[27px] bg-ink [clip-path:polygon(0_0,0_100%,100%_100%)]"
                    />
                    <span
                      aria-hidden
                      className="guilloche pointer-events-none absolute inset-0 opacity-20 [mask-image:linear-gradient(180deg,transparent_32%,#000)]"
                    />
                    <div className="relative flex items-center gap-3 font-mono text-[10.5px] tracking-[0.14em] text-fg-3 uppercase">
                      <span className="text-fg tabular-nums">0{n + 1}</span>
                      <span>{fieldById[i.fields[0]].short}</span>
                      <span className="tabular-nums">{i.year}</span>
                      {i.essential ? <EssentialStamp /> : null}
                    </div>
                    <h3 className="relative mt-5 max-w-[22ch] font-serif text-[30px] leading-[1.08] font-normal tracking-[-0.025em] text-fg transition-colors group-hover:text-accent sm:text-[34px]">
                      {i.title}
                    </h3>
                    <p className="relative mt-4 max-w-[52ch] text-[15px] leading-relaxed text-fg-2">{i.why}</p>
                    <div className="relative mt-auto flex items-center justify-between gap-4 border-t border-dashed border-line/80 pt-5 font-mono text-[11px] text-fg-3">
                      <span className="flex items-center gap-3">
                        <LevelMeter level={i.level} />
                        <span>{formatMinutes(i.minutes)}</span>
                      </span>
                      <span className="card-arrow inline-flex items-center gap-1.5 tracking-[0.1em] uppercase group-hover:translate-x-1 group-hover:text-fg">
                        Read the explainer <ArrowRight className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
                <div aria-hidden className="page-edges mx-px h-[9px] opacity-85" />
              </Link>
            ))}
          </div>

          <ol className="mt-12 border-t border-line">
            {rest.map((i, n) => (
              <li key={i.id} className="index-row relative border-b border-line">
                <span aria-hidden className="index-fill absolute inset-0 bg-surface-2" />
                <Link
                  href={`/library/${i.id}`}
                  className="relative grid grid-cols-[44px_minmax(0,1fr)_20px] items-baseline gap-x-4 py-6 md:grid-cols-[64px_minmax(0,1fr)_150px_70px_80px_24px]"
                >
                  <span className="font-mono text-[11px] text-fg-3 tabular-nums">0{n + 3}</span>
                  <span>
                    <span className="block font-serif text-[22px] leading-snug tracking-[-0.02em] text-fg sm:text-[25px]">{i.title}</span>
                    <span className="mt-1.5 hidden max-w-[70ch] truncate text-[14px] text-fg-2 md:block">{i.why}</span>
                  </span>
                  <span className="hidden font-mono text-[10.5px] tracking-[0.12em] text-fg-3 uppercase md:block">
                    {fieldById[i.fields[0]].short}
                  </span>
                  <span className="hidden font-mono text-[11px] text-fg-3 tabular-nums md:block">{i.year}</span>
                  <span className="hidden font-mono text-[11px] text-fg-3 md:block">{formatMinutes(i.minutes)}</span>
                  <ArrowRight className="index-arrow size-4 text-fg" />
                </Link>
              </li>
            ))}
          </ol>
        </Frame>
      </section>

      {/* ═════════ 7 · Slate: the live wire ═════════ */}
      <section className="paper-grain border-t border-dashed border-line bg-surface-3">
        <Frame className="pt-20 pb-28 sm:pt-28 sm:pb-36">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Kicker live>Stay current · refreshed hourly</Kicker>
              <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-fg sm:text-[50px]">
                What {SOURCES.length} engineering teams
                <br />
                shipped this week.
              </h2>
              <p className="mt-6 max-w-[48ch] text-[16px] leading-[1.65] text-fg-2">
                The library gives you timeless foundations; the live wire keeps you sharp without scrolling social
                feeds or checking fifty blogs. Every new post and paper is tagged by field and depth automatically.
              </p>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                <SectionLink href="/latest">Open the live wire</SectionLink>
                <SectionLink href="/sources">See all {SOURCES.length} sources</SectionLink>
              </div>
            </div>
            <div className="hidden sm:block">
              <Constellation />
            </div>
          </div>

          <div className="mt-16">
            <Suspense fallback={<WireSkeleton />}>
              <WireList />
            </Suspense>
          </div>
        </Frame>
      </section>

      {/* ═════════ 8 · Collage call to action, straddling into the footer ═════════ */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="paper-grain absolute inset-x-0 top-0 h-[52%] bg-surface-3" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[48%] bg-[#041214]" />

        <div className="relative mx-auto max-w-[1296px] px-5 pb-24 sm:px-10 sm:pb-32">
          {/* Scraps */}
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
            <Plate
              name="rookery"
              position="40% 30%"
              sizes="300px"
              className="torn absolute top-[2%] left-[3%] h-[220px] w-[300px] -rotate-[4deg] shadow-[0_18px_30px_-12px_rgba(4,18,20,0.4)]"
              windows={[{ x: 8, y: 12, w: 22, h: 26, tone: "oxide" }]}
            />
            <span className="absolute top-[30%] left-[8%] h-[150px] w-[120px] rotate-[2deg] bg-verdi/90" />
            <Plate
              name="chicago"
              position="62% 46%"
              sizes="240px"
              className="torn absolute top-[52%] left-[1%] h-[170px] w-[240px] rotate-[3deg] shadow-[0_18px_30px_-12px_rgba(0,0,0,0.6)]"
            />
            <div className="cyan-weave absolute top-[44%] right-[4%] h-[300px] w-[440px]" />
            <Barcode seed={3} runs={[{ a: "#2f7a52", b: "#7fd8c8", share: 1 }]} className="absolute top-[10%] right-[24%] h-5 w-24" />
            <Barcode seed={5} runs={[{ a: "#007582", b: "#5fb9bf", share: 1 }]} className="absolute top-[18%] right-[8%] h-6 w-14" />
            <Barcode seed={9} runs={[{ a: "#9d4c42", b: "#d39a8f", share: 1 }]} className="absolute top-[26%] right-[14%] h-5 w-10" />
            <Barcode seed={13} runs={[{ a: "#0e9aa3", b: "#6fd3c8", share: 1 }]} className="absolute top-[34%] right-[6%] h-5 w-16" />
            <Barcode seed={17} runs={[{ a: "#6a7f83", b: "#b4c6c8", share: 1 }]} className="absolute bottom-[14%] left-[22%] h-5 w-36" />
            <Barcode seed={19} runs={[{ a: "#aeeeda", b: "#e6fbf4", share: 1 }]} className="absolute bottom-[24%] left-[12%] h-5 w-10" />
          </div>

          <div className="relative mx-auto mt-6 max-w-[840px] border border-line bg-surface shadow-[0_30px_60px_-30px_rgba(4,18,20,0.5)]">
            <div className="m-3 border border-dashed border-line px-6 pt-14 pb-10 text-center sm:px-14 sm:pt-20">
              <h2 className="font-serif text-[40px] font-normal leading-[1.02] tracking-[-0.035em] text-fg sm:text-[58px]">
                Start your first path today.
              </h2>
              <p className="mx-auto mt-5 max-w-[48ch] text-[16px] leading-relaxed text-fg-2">
                Pick a field, read the plain-language brief first, and build one small project per module. Free,
                private, and saved right in your browser.
              </p>
              <div className="mt-9 flex flex-col items-center gap-4">
                <a
                  href="#start"
                  className="btn-ink pressable hover-fade inline-flex h-[54px] min-w-[260px] items-center justify-center px-8 font-serif text-[17px] font-normal hover:opacity-90"
                >
                  Build your reading path
                </a>
                <Link
                  href="/about"
                  className="hover-fade font-mono text-[11px] tracking-[0.12em] text-fg-2 uppercase underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg"
                >
                  Read how we choose entries
                </Link>
              </div>
            </div>
            <div className="border-t border-line px-6 py-3 sm:px-8">
              <MetaRow />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
