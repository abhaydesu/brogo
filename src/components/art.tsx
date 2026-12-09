import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

/* ───────────── Archival plates with colour windows ───────────── */

export type PlateName = "chicago" | "chicago-dark" | "rookery" | "rookery-dark";
export type Tone = "carbon" | "deep" | "verdi" | "oxide" | "paper" | "cyan";
export type Win = { x: number; y: number; w: number; h: number; tone: Tone; o?: number };

const PLATE_SRC: Record<PlateName, string> = {
  chicago: "/plates/chicago.jpg",
  "chicago-dark": "/plates/chicago-dark.jpg",
  rookery: "/plates/rookery.jpg",
  "rookery-dark": "/plates/rookery-dark.jpg",
};

const TONE: Record<Tone, { bg: string; o: number; blend?: CSSProperties["mixBlendMode"] }> = {
  carbon: { bg: "#041214", o: 0.78, blend: "multiply" },
  deep: { bg: "#002d33", o: 0.82, blend: "multiply" },
  cyan: { bg: "#007582", o: 0.7, blend: "multiply" },
  verdi: { bg: "#aeeeda", o: 0.58 },
  paper: { bg: "#d8fbf3", o: 0.88 },
  oxide: { bg: "#9d4c42", o: 0.96 },
};

export function windowStyle(w: Win): CSSProperties {
  const t = TONE[w.tone];
  return {
    left: `${w.x}%`,
    top: `${w.y}%`,
    width: `${w.w}%`,
    height: `${w.h}%`,
    backgroundColor: t.bg,
    opacity: w.w === 0 || w.h === 0 ? 0 : (w.o ?? t.o),
    mixBlendMode: t.blend,
  };
}

export function Plate({
  name,
  windows = [],
  position = "50% 50%",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  preload = false,
  className = "",
  children,
}: {
  name: PlateName;
  windows?: Win[];
  position?: string;
  sizes?: string;
  preload?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`${/\b(absolute|fixed|sticky)\b/.test(className) ? "" : "relative"} overflow-hidden ${className}`}>
      <Image
        src={PLATE_SRC[name]}
        alt=""
        fill
        sizes={sizes}
        preload={preload}
        className="object-cover select-none"
        style={{ objectPosition: position }}
      />
      {windows.map((w, i) => (
        <span key={i} aria-hidden className="window absolute" style={windowStyle(w)} />
      ))}
      {children}
    </div>
  );
}

/* ───────────── Colour barcode strip ───────────── */

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Run = { a: string; b: string; share: number };

export const BRAND_RUNS: Run[] = [
  { a: "#007582", b: "#5fb9bf", share: 22 },
  { a: "#2f7a52", b: "#7fd8c8", share: 17 },
  { a: "#6a7f83", b: "#b4c6c8", share: 21 },
  { a: "#aeeeda", b: "#e6fbf4", share: 5 },
  { a: "#0e9aa3", b: "#6fd3c8", share: 7 },
  { a: "#9d4c42", b: "#d39a8f", share: 4 },
  { a: "#0b5a63", b: "#3f8f97", share: 24 },
];

export function Barcode({
  runs = BRAND_RUNS,
  seed = 7,
  className = "h-5 w-full",
}: {
  runs?: Run[];
  seed?: number;
  className?: string;
}) {
  const r = rng(seed);
  const total = runs.reduce((n, x) => n + x.share, 0);
  const W = 1000;
  const rects: { x: number; w: number; c: string }[] = [];
  let x = 0;
  for (const run of runs) {
    const end = x + (run.share / total) * W;
    let flip = false;
    while (x < end) {
      const w = Math.min(end - x, 1.2 + r() * 4.2);
      rects.push({ x, w, c: flip ? run.b : run.a });
      x += w + 0.6 + r() * 1.1;
      flip = !flip;
    }
    x = end;
  }
  return (
    <svg aria-hidden viewBox={`0 0 ${W} 20`} preserveAspectRatio="none" shapeRendering="crispEdges" className={className}>
      {rects.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={20} fill={b.c} />
      ))}
    </svg>
  );
}

/* ───────────── Mono meta row (process // version // classification) ───────────── */

export function MetaRow({ inverted = false, className = "" }: { inverted?: boolean; className?: string }) {
  const muted = inverted ? "text-white/45" : "text-fg-3";
  const strong = inverted ? "text-white/70" : "text-fg-2";
  const line = inverted ? "border-white/20" : "border-line";
  return (
    <div
      className={`flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[9.5px] uppercase tracking-[0.12em] ${muted} ${className}`}
    >
      <div>
        <p>Workflow</p>
        <p className={`mt-0.5 ${strong}`}>Pick a topic → Read → Build → Keep up</p>
      </div>
      <div className={`border border-dashed px-3 py-1.5 ${line}`}>
        <p>BG-2026-001 {"//"} Edition</p>
        <p className={strong}>1.0</p>
      </div>
      <div>
        <p>Classification</p>
        <p className={`mt-0.5 ${strong}`}>Library / Paths / Latest</p>
      </div>
    </div>
  );
}
