import Link from "next/link";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import { EssentialStamp, Kicker, LevelMeter, formatMinutes } from "@/components/bits";
import { Barcode, MetaRow, Plate } from "@/components/art";
import { HeroSpread } from "@/components/hero-spread";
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
    <div className={`relative z-10 mx-auto max-w-[1296px] border-x px-5 sm:px-10 ${rails} ${className}`}>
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
        Nothing new right now. Check back soon, or browse the {LIBRARY.length} readings in the library.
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

/* ───────────── The bookcase: one spine per topic ───────────── */

const SPINES = [
  { bg: "#2a4f8c", fg: "#f5f1e6", h: 90 },
  { bg: "#0b1221", fg: "#f2c45a", h: 82 },
  { bg: "#faf8f1", fg: "#0b1221", h: 96, ring: true },
  { bg: "#152a4f", fg: "#f5f1e6", h: 86 },
  { bg: "#f2c45a", fg: "#0b1221", h: 79 },
  { bg: "#22427a", fg: "#f5f1e6", h: 93 },
  { bg: "#e1dac8", fg: "#0b1221", h: 84, ring: true },
  { bg: "#0b1221", fg: "#f5f1e6", h: 91 },
  { bg: "#5274ad", fg: "#f5f1e6", h: 80 },
];

type Book = { href: string; code: string; label: string; count: number; bg: string; fg: string; h: number; ring?: boolean };

function Spine({ b, flip = false, z = 1, depth = 10 }: { b: Book; flip?: boolean; z?: number; depth?: number }) {
  return (
    <li
      className={`spine block-3d shrink-0 ${flip ? "flip" : ""}`}
      style={
        {
          height: `${b.h}%`,
          width: Math.min(124, 46 + b.count * 2),
          zIndex: z,
          "--d": `${depth}px`,
          "--top": `color-mix(in srgb, ${b.bg} 78%, #fff)`,
          "--side": `color-mix(in srgb, ${b.bg} 62%, #000)`,
        } as CSSProperties
      }
    >
      <Link
        href={b.href}
        title={`${b.label} · ${b.count} readings`}
        className={`flex h-full flex-col items-center justify-between overflow-hidden py-3 shadow-[inset_-6px_0_10px_-6px_rgba(0,0,0,0.35),inset_6px_0_10px_-8px_rgba(255,255,255,0.35)] ${
          b.ring ? "outline outline-1 -outline-offset-1 outline-[#a69c84]" : ""
        }`}
        style={{ background: b.bg, color: b.fg }}
      >
        <span className="flex w-full flex-col items-center gap-[3px]">
          <span className="block h-px w-full bg-current opacity-30" />
          <span className="font-mono text-[10px] tracking-[0.12em] uppercase tabular-nums opacity-80">{b.code}</span>
          <span className="block h-px w-full bg-current opacity-30" />
        </span>
        <span className="min-h-0 flex-1 overflow-hidden py-3 font-serif text-[16px] leading-none tracking-[-0.01em] whitespace-nowrap [writing-mode:vertical-rl] rotate-180">
          {b.label}
        </span>
        <span className="font-mono text-[10.5px] tabular-nums opacity-80">{b.count}</span>
      </Link>
    </li>
  );
}

const WALL = { t: 54, s: 76, b: 48 };

function Bookshelf() {
  const books: Book[] = [
    ...FIELDS.map((f, idx) => ({
      href: `/library?field=${f.id}`,
      code: String(idx + 1).padStart(2, "0"),
      label: f.name,
      count: LIBRARY.filter((i) => i.fields.includes(f.id)).length,
      ...SPINES[idx % SPINES.length],
    })),
    { href: "/library", code: "All", label: "The whole library", count: LIBRARY.length, bg: "#b4462f", fg: "#f5f1e6", h: 100 },
  ];
  const mid = (books.length - 1) / 2;
  const wall = (shade: string): CSSProperties => ({
    backgroundImage: `var(--guilloche), ${shade}`,
    backgroundSize: "26px 26px, auto",
  });

  return (
    <div>
      <div className="grid grid-cols-2 border-y border-dashed border-line font-mono text-[11px] tracking-[0.14em] text-fg-3 uppercase">
        <span className="px-3 py-2.5">Browse by topic {"//"} {FIELDS.length} topics</span>
        <span className="border-l border-dashed border-line px-3 py-2.5 text-right sm:text-left">
          {LIBRARY.length} readings · {LIBRARY.filter((i) => i.essential).length} essential
        </span>
      </div>

      {/* Desktop: a recessed bookcase in one-point perspective */}
      <div className="relative hidden h-[500px] border-x border-b border-dashed border-line md:block">
        <div
          className="absolute inset-0 bg-surface-3"
          style={{
            ...wall("linear-gradient(180deg, rgba(11,18,33,.2), rgba(11,18,33,.06))"),
            clipPath: `polygon(0 0, 100% 0, calc(100% - ${WALL.s}px) ${WALL.t}px, ${WALL.s}px ${WALL.t}px)`,
          }}
        />
        <div
          className="absolute inset-0 bg-surface-3"
          style={{
            ...wall("linear-gradient(90deg, rgba(11,18,33,.12), rgba(11,18,33,.03))"),
            clipPath: `polygon(0 0, ${WALL.s}px ${WALL.t}px, ${WALL.s}px calc(100% - ${WALL.b}px), 0 100%)`,
          }}
        />
        <div
          className="absolute inset-0 bg-surface-3"
          style={{
            ...wall("linear-gradient(270deg, rgba(11,18,33,.12), rgba(11,18,33,.03))"),
            clipPath: `polygon(100% 0, 100% 100%, calc(100% - ${WALL.s}px) calc(100% - ${WALL.b}px), calc(100% - ${WALL.s}px) ${WALL.t}px)`,
          }}
        />
        {/* Shelf floor, in front */}
        <div
          className="absolute inset-0 bg-[#5c4a33]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 1px, transparent 1px 22px), linear-gradient(0deg, #3d3122, #6b5739)",
            clipPath: `polygon(${WALL.s}px calc(100% - ${WALL.b}px), calc(100% - ${WALL.s}px) calc(100% - ${WALL.b}px), 100% 100%, 0 100%)`,
          }}
        />
        {/* Back wall */}
        <div
          className="absolute border border-line-strong/60 bg-surface-2 shadow-[inset_0_18px_30px_rgba(11,18,33,0.14)]"
          style={{ top: WALL.t, bottom: WALL.b, left: WALL.s, right: WALL.s }}
        />
        {/* Books against the back wall */}
        <ul
          className="absolute flex items-end justify-center gap-[6px] px-6 pt-10"
          style={{ top: WALL.t, bottom: WALL.b, left: WALL.s, right: WALL.s }}
        >
          {books.map((b, i) => (
            <Spine key={b.href} b={b} flip={i > mid} z={i > mid ? 100 - i : i + 1} />
          ))}
        </ul>
        {/* Soft contact shadow where the books meet the shelf */}
        <span
          aria-hidden
          className="pointer-events-none absolute h-6 bg-gradient-to-t from-[#0b1221]/25 to-transparent"
          style={{ bottom: WALL.b, left: WALL.s, right: WALL.s }}
        />
      </div>

      {/* Mobile: a plain shelf that scrolls sideways */}
      <div className="no-scrollbar -mx-5 overflow-x-auto px-5 md:hidden">
        <div className="w-max min-w-full">
          <ul className="flex h-[320px] items-end gap-[6px] px-2 pt-10">
            {books.map((b, i) => (
              <Spine key={b.href} b={b} z={i + 1} depth={8} />
            ))}
          </ul>
          <div className="h-[14px] bg-[#5c4a33] shadow-[0_14px_22px_-12px_rgba(11,18,33,0.45)]" />
        </div>
      </div>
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
      label: "New to this",
      gain: "Start with the classics, explained in plain words.",
      n: LIBRARY.filter((i) => i.level === "beginner").length,
    },
    {
      level: "intermediate",
      label: "Building things",
      gain: "Learn how real systems are designed and why.",
      n: LIBRARY.filter((i) => i.level === "intermediate").length,
    },
    {
      level: "advanced",
      label: "Experienced",
      gain: "Go deep on research papers and outage reports.",
      n: LIBRARY.filter((i) => i.level === "advanced").length,
    },
  ] as const;

  const pillars = [
    {
      n: "01",
      title: "Explained simply",
      body: "Every reading starts with a short summary and its key ideas.",
    },
    {
      n: "02",
      title: "In the right order",
      body: "Each topic goes from easiest to hardest, so you know what to read next.",
    },
    {
      n: "03",
      title: "Learn by building",
      body: "Reading paths end each step with a small project to build.",
    },
  ];

  return (
    <>
      {/* ═════════ 1 · Hero: the open book ═════════ */}
      <section className="paper-grain overflow-hidden">
        <div className="relative z-10 mx-auto max-w-[1296px] border-x border-line">
          <div className="fade-in relative px-5 pt-20 text-center sm:pt-28">
            <h1 className="mx-auto max-w-[900px] font-serif text-[46px] font-normal leading-[0.98] tracking-[-0.04em] text-balance text-fg sm:text-[82px]">
              The best engineering reading, made easy.
            </h1>
            <p className="mx-auto mt-7 max-w-[58ch] text-[16.5px] leading-[1.6] text-fg-2">
              brogo is a free reading guide for software engineers. We pick the classic papers and best engineering
              blogs, explain each one in plain words, and put them in order.
            </p>
            <div className="mt-10 flex flex-col items-center gap-5">
              <a
                href="#start"
                className="btn-ink pressable hover-fade inline-flex h-[54px] min-w-[260px] items-center justify-center px-8 font-serif text-[17px] font-normal tracking-[-0.01em] hover:opacity-90"
              >
                Find your reading path
              </a>
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                <Link
                  href="/library"
                  className="hover-fade font-mono text-[11px] tracking-[0.12em] text-fg-2 uppercase underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg"
                >
                  Browse the library
                </Link>
                <a
                  href="#how"
                  className="hover-fade font-mono text-[11px] tracking-[0.12em] text-fg-2 uppercase underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg"
                >
                  How it works
                </a>
              </div>
            </div>
          </div>

          <div className="relative mt-8 sm:mt-2">
            <HeroSpread />
          </div>
        </div>

        {/* The three features: plate-topped panels */}
        <div className="relative z-10 border-y border-dashed border-line bg-surface-2">
          <div className="mx-auto grid max-w-[1296px] gap-6 border-x border-dashed border-line px-5 py-12 sm:grid-cols-3 sm:px-10 sm:py-16">
            {(
              [
                {
                  href: "/library",
                  n: LIBRARY.length,
                  unit: "readings",
                  title: "Library",
                  desc: "Must-read papers and posts, each with a plain-English summary.",
                  plate: "rookery",
                  pos: "50% 30%",
                  win: "left-[10%] top-[18%] h-[56%] w-[22%] bg-[#152a4f]/85 mix-blend-multiply",
                  bar: "bg-verdi",
                },
                {
                  href: "/paths",
                  n: PATHS.length,
                  unit: "paths",
                  title: "Reading paths",
                  desc: "Step-by-step paths, with a small project to build at each step.",
                  plate: "chicago",
                  pos: "60% 55%",
                  win: "left-[14%] top-[30%] h-[40%] w-[16%] bg-[#f2c45a]/70",
                  bar: "bg-cyan",
                },
                {
                  href: "/latest",
                  n: SOURCES.length,
                  unit: "sources",
                  title: "Latest",
                  desc: "New posts from engineering teams and labs, in one feed, every hour.",
                  plate: "chicago",
                  pos: "72% 22%",
                  win: "left-[12%] top-[22%] h-[30%] w-[12%] bg-[#b4462f]",
                  bar: "bg-oxide",
                },
              ] as const
            ).map((f, idx) => (
              <Link
                key={f.href}
                href={f.href}
                className="group relative flex flex-col border border-line bg-surface shadow-[0_1px_0_var(--line),0_22px_40px_-28px_rgba(11,18,33,0.55)] transition-[transform,box-shadow,border-color] duration-200 ease-[var(--ease-out)] hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_1px_0_var(--line),0_30px_50px_-28px_rgba(11,18,33,0.7)]"
              >
                {/* Framed plate with a colour window that slides on hover */}
                <div className="m-2 border border-dashed border-line-strong/70 p-1.5">
                  <Plate name={f.plate} position={f.pos} sizes="400px" className="h-[132px] shadow-[inset_0_0_0_1px_rgba(11,18,33,0.15)]">
                    <span
                      aria-hidden
                      className={`absolute transition-transform duration-700 ease-[var(--ease-in-out)] group-hover:translate-x-[240%] ${f.win}`}
                    />
                    <span className="absolute top-2 left-2 bg-[#0b1221]/85 px-1.5 py-[3px] font-mono text-[9.5px] tracking-[0.14em] text-white/80 uppercase backdrop-blur-sm">
                      Plate 0{idx + 1}
                    </span>
                  </Plate>
                </div>

                <div className="flex flex-1 flex-col px-6 pt-4 pb-5">
                  <p className="font-mono text-[10.5px] tracking-[0.14em] text-fg-3 uppercase tabular-nums">
                    0{idx + 1} {"//"} Feature
                  </p>
                  <p className="mt-2 font-serif text-[30px] leading-[1.08] tracking-[-0.025em] text-fg">{f.title}</p>
                  <p className="mt-2.5 mb-6 text-[14.5px] leading-relaxed text-fg-2">{f.desc}</p>
                  <div className="mt-auto flex items-end justify-between border-t border-dashed border-line pt-4">
                    <p className="flex items-baseline gap-2">
                      <span className="font-serif text-[30px] leading-none tracking-[-0.02em] text-fg tabular-nums">{f.n}</span>
                      <span className="font-mono text-[10.5px] tracking-[0.12em] text-fg-3 uppercase">{f.unit}</span>
                    </p>
                    <ArrowRight className="card-arrow size-4 text-fg-2 group-hover:translate-x-1 group-hover:text-fg" />
                  </div>
                </div>
                <span aria-hidden className={`block h-[3px] w-full ${f.bar}`} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ 2 · Why brogo was built + the catalog cabinet ═════════ */}
      <section id="why" className="paper-grain scroll-mt-16">
        <Frame className="pt-20 sm:pt-28">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <Kicker>Why brogo</Kicker>
              <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-fg sm:text-[50px]">
                Great reading is hard to find and hard to start.
              </h2>
            </div>
            <div className="space-y-4 text-[16px] leading-[1.65] text-fg-2 lg:pt-12">
              <p>
                The best ideas in software live in research papers and company engineering blogs. Papers are dense,
                and blogs are spread across dozens of sites.
              </p>
              <p>brogo picks what&apos;s worth reading, explains it simply, and shows you what to read next.</p>
            </div>
          </div>

          <ol className="mt-14 grid divide-y divide-line border-t border-line md:grid-cols-3 md:divide-x md:divide-y-0">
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
            <Bookshelf />
          </div>
        </Frame>
      </section>

      {/* Perspective floor into the cyanotype band */}
      <div aria-hidden className="floor-drop" />

      {/* ═════════ 3 · Cyanotype: a blueprint staircase of levels ═════════ */}
      <div className="bg-[#0b1221]">
        <section className="cyan-weave dog-ear-bottom [--fold:96px]">
          <div className="relative z-10 mx-auto max-w-[1296px] px-5 pt-16 pb-28 sm:px-10 sm:pt-24 sm:pb-36">
            <div className="mx-auto max-w-[1160px]">
              <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
                <div>
                  <Kicker inverted>For every level</Kicker>
                  <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-white sm:text-[50px]">
                    Start wherever you are.
                  </h2>
                  <p className="mt-5 max-w-[40ch] text-[15.5px] leading-relaxed text-white/75">
                    Pick your level and get readings that fit.
                  </p>
                </div>

                {/* Elevation drawing: three steps */}
                <div>
                  <p className="flex justify-between font-mono text-[10px] tracking-[0.14em] text-white/50 uppercase">
                    <span>Section A–A · Reading depth</span>
                    <span className="hidden sm:inline">Scale 1 : {LIBRARY.length}</span>
                  </p>
                  <div className="mt-10 grid grid-cols-1 gap-10 pr-6 sm:h-[400px] sm:grid-cols-3 sm:items-end sm:gap-0">
                    {tiers.map((t, idx) => (
                      <Link
                        key={t.level}
                        href={`/library?level=${t.level}`}
                        className="block-3d group flex flex-col border-t-2 border-l-2 border-white/80 bg-[#1d3a6c] p-5 shadow-[0_30px_40px_-24px_rgba(6,11,23,0.7)] transition-colors hover:bg-[#244682]"
                        style={
                          {
                            height: `var(--step-h)`,
                            "--step-h": `${46 + idx * 27}%`,
                            "--d": "24px",
                            "--top": "linear-gradient(90deg, rgba(255,255,255,.28), rgba(255,255,255,.16))",
                            "--side": "#10264a",
                            zIndex: idx + 1,
                          } as CSSProperties
                        }
                      >
                        <span aria-hidden className="hatch pointer-events-none absolute inset-0" />
                        <p className="relative font-mono text-[10px] tracking-[0.14em] text-verdi uppercase">
                          Step 0{idx + 1} · {t.level}
                        </p>
                        <p className="relative mt-2 font-serif text-[24px] leading-tight tracking-[-0.02em] text-white">{t.label}</p>
                        <p className="relative mt-2 max-w-[26ch] text-[13.5px] leading-relaxed text-white/75">{t.gain}</p>
                        <p className="relative mt-auto pt-6 font-mono text-[10.5px] tracking-[0.12em] text-white/80 uppercase tabular-nums">
                          {t.n} readings <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                        </p>
                      </Link>
                    ))}
                  </div>
                  <div aria-hidden className="hidden h-[2px] bg-white/80 sm:block" />
                </div>
              </div>

              <div className="mt-16 grid gap-10 border-t border-white/20 pt-10 md:grid-cols-2 md:gap-16">
                <div>
                  <h3 className="font-serif text-[23px] font-normal tracking-[-0.015em] text-white">Carefully chosen</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/75">
                    Every pick has won an award, is taught at top universities, or is a respected engineering
                    write-up.
                  </p>
                </div>
                <div>
                  <h3 className="font-serif text-[23px] font-normal tracking-[-0.015em] text-white">Free and private</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/75">
                    Save readings and track your progress in your browser. No account needed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ═════════ 4 · Carbon: how brogo works ═════════ */}
      <HowItWorks />

      {/* ═════════ 5 · Start here (interactive) ═════════ */}
      <HomePicker />

      {/* ═════════ 6 · The canon ═════════ */}
      <section className="paper-grain border-t border-line">
        <Frame className="py-20 sm:py-28">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <Kicker>From the library</Kicker>
              <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-fg sm:text-[50px]">
                Start with these classics.
              </h2>
              <p className="mt-4 max-w-[54ch] text-[15.5px] leading-relaxed text-fg-2">
                Each one comes with a plain-English summary and its key ideas.
              </p>
            </div>
            <SectionLink href="/library?essential=true">All {essentials} essentials</SectionLink>
          </div>

          <div className="mt-12 grid items-stretch gap-6 md:grid-cols-2">
            {[first, second].map((i, n) => (
              <Link
                key={i.id}
                href={`/library/${i.id}`}
                className="group flex h-full flex-col drop-shadow-[0_12px_22px_rgba(11,18,33,0.12)] transition-[filter,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:drop-shadow-[0_18px_30px_rgba(11,18,33,0.18)] dark:drop-shadow-[0_16px_28px_rgba(0,0,0,0.55)]"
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
                        Read the summary <ArrowRight className="size-3.5" />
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
      <section className="paper-grain border-t border-line bg-surface-3">
        <Frame className="pt-20 pb-28 sm:pt-28 sm:pb-36">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Kicker live>Latest · updated hourly</Kicker>
              <h2 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-fg sm:text-[50px]">
                New from {SOURCES.length} top
                <br />
                engineering teams.
              </h2>
              <p className="mt-6 max-w-[48ch] text-[16px] leading-[1.65] text-fg-2">
                New posts and papers from top engineering blogs and research labs, all in one feed.
              </p>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                <SectionLink href="/latest">See all latest posts</SectionLink>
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
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[48%] bg-[#0b1221]" />

        <div className="relative mx-auto max-w-[1296px] px-5 pb-24 sm:px-10 sm:pb-32">
          {/* Scraps */}
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
            <Plate
              name="rookery"
              position="40% 30%"
              sizes="300px"
              className="torn absolute top-[2%] left-[3%] h-[220px] w-[300px] -rotate-[4deg] shadow-[0_18px_30px_-12px_rgba(11,18,33,0.4)]"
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
            <Barcode seed={3} runs={[{ a: "#b98a2c", b: "#e9b443", share: 1 }]} className="absolute top-[10%] right-[24%] h-5 w-24" />
            <Barcode seed={5} runs={[{ a: "#2a4f8c", b: "#8ba3cf", share: 1 }]} className="absolute top-[18%] right-[8%] h-6 w-14" />
            <Barcode seed={9} runs={[{ a: "#b4462f", b: "#e3a08d", share: 1 }]} className="absolute top-[26%] right-[14%] h-5 w-10" />
            <Barcode seed={13} runs={[{ a: "#3d66ad", b: "#f0c45e", share: 1 }]} className="absolute top-[34%] right-[6%] h-5 w-16" />
            <Barcode seed={17} runs={[{ a: "#7e7968", b: "#cbc2aa", share: 1 }]} className="absolute bottom-[14%] left-[22%] h-5 w-36" />
            <Barcode seed={19} runs={[{ a: "#f2c45a", b: "#fbefcd", share: 1 }]} className="absolute bottom-[24%] left-[12%] h-5 w-10" />
          </div>

          <div className="relative mx-auto mt-6 max-w-[840px] border border-line bg-surface shadow-[0_30px_60px_-30px_rgba(11,18,33,0.5)]">
            <div className="m-3 border border-dashed border-line px-6 pt-14 pb-10 text-center sm:px-14 sm:pt-20">
              <h2 className="font-serif text-[40px] font-normal leading-[1.02] tracking-[-0.035em] text-fg sm:text-[58px]">
                Start reading today.
              </h2>
              <p className="mx-auto mt-5 max-w-[48ch] text-[16px] leading-relaxed text-fg-2">
                Free. No sign-up. Your progress is saved in your browser.
              </p>
              <div className="mt-9 flex flex-col items-center gap-4">
                <a
                  href="#start"
                  className="btn-ink pressable hover-fade inline-flex h-[54px] min-w-[260px] items-center justify-center px-8 font-serif text-[17px] font-normal hover:opacity-90"
                >
                  Find your reading path
                </a>
                <Link
                  href="/about"
                  className="hover-fade font-mono text-[11px] tracking-[0.12em] text-fg-2 uppercase underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg"
                >
                  How we choose readings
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
