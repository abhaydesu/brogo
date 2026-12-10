import type { ReactNode } from "react";
import { levelName, type Level } from "@/lib/taxonomy";
import { Plate, type PlateName, type Win } from "./art";

const LEVEL_BARS: Record<Level, number> = { beginner: 1, intermediate: 2, advanced: 3 };

/** Crisp three-bar level meter. */
export function LevelMeter({ level, showLabel = true }: { level: Level; showLabel?: boolean }) {
  const n = LEVEL_BARS[level];
  return (
    <span className="inline-flex items-center gap-1.5 text-fg-2" title={levelName[level]}>
      <span className="inline-flex items-end gap-[2px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-[3px] ${i < n ? "bg-accent-bright" : "bg-line"}`}
            style={{ height: 5 + i * 3 }}
          />
        ))}
      </span>
      {showLabel ? <span>{levelName[level]}</span> : <span className="sr-only">{levelName[level]}</span>}
    </span>
  );
}

/** Mono section label hung from a small bookmark ribbon. */
export function Kicker({
  children,
  inverted = false,
  live = false,
}: {
  children: ReactNode;
  inverted?: boolean;
  live?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-start gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.16em] ${
        inverted ? "text-white/80" : "text-fg-2"
      }`}
    >
      <span
        aria-hidden
        className={`ribbon -mt-[3px] block h-[19px] w-[9px] shrink-0 [--notch:4px] ${
          inverted ? "bg-verdi" : "bg-oxide"
        } ${live ? "live-dot" : ""}`}
      />
      <span>{children}</span>
    </span>
  );
}

/** Oxide stamp for essential readings. */
export function EssentialStamp({ children = "Essential" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center bg-oxide px-1.5 py-[2px] font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#f5f1e6]">
      {children}
    </span>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-6 items-center border border-dashed border-line px-2.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-fg-2">
      {children}
    </span>
  );
}

export function Dot() {
  return <span aria-hidden className="text-line-strong">/</span>;
}

export function formatMinutes(m: number) {
  if (m < 60) return `${m} min`;
  const h = m / 60;
  return h >= 10 ? `${Math.round(h)} hr` : `${Number.isInteger(h) ? h : h.toFixed(1)} hr`;
}

export function PageShell({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="paper-grain min-h-full">
      <div className="relative z-10 mx-auto max-w-[1296px] border-x border-dashed border-line px-5 pb-24 sm:px-10">
        <div className={narrow ? "mx-auto max-w-[740px]" : "mx-auto max-w-[1160px]"}>{children}</div>
      </div>
    </div>
  );
}

const HEADER_PLATES: Record<string, { name: PlateName; position: string; windows: Win[] }> = {
  chicago: {
    name: "chicago",
    position: "60% 40%",
    windows: [
      { x: 8, y: 12, w: 34, h: 44, tone: "deep" },
      { x: 62, y: 50, w: 30, h: 38, tone: "verdi" },
      { x: 16, y: 66, w: 13, h: 22, tone: "oxide" },
    ],
  },
  rookery: {
    name: "rookery",
    position: "50% 35%",
    windows: [
      { x: 6, y: 10, w: 14, h: 22, tone: "oxide" },
      { x: 56, y: 8, w: 38, h: 40, tone: "deep" },
      { x: 62, y: 56, w: 30, h: 26, tone: "paper" },
    ],
  },
  wire: {
    name: "chicago",
    position: "75% 30%",
    windows: [
      { x: 10, y: 14, w: 28, h: 14, tone: "deep" },
      { x: 40, y: 34, w: 28, h: 14, tone: "verdi" },
      { x: 70, y: 54, w: 12, h: 14, tone: "oxide" },
      { x: 22, y: 70, w: 34, h: 14, tone: "paper" },
    ],
  },
};

export function PageHeader({
  kicker,
  title,
  live = false,
  plate,
  children,
}: {
  kicker?: string;
  title: string;
  live?: boolean;
  plate?: keyof typeof HEADER_PLATES;
  children?: ReactNode;
}) {
  const p = plate ? HEADER_PLATES[plate] : null;
  return (
    <header className="fade-in pt-14 sm:pt-20">
      <div className={p ? "grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_400px]" : ""}>
        <div className="pb-10 sm:pb-12">
          {kicker ? <Kicker live={live}>{kicker}</Kicker> : null}
          <h1 className="mt-6 font-serif text-[44px] font-normal leading-[1] tracking-[-0.035em] text-fg sm:text-[64px]">
            {title}
          </h1>
          {children ? <div className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-fg-2">{children}</div> : null}
        </div>
        {p ? (
          <Plate
            name={p.name}
            position={p.position}
            windows={p.windows}
            sizes="400px"
            className="mb-[-1px] hidden aspect-[16/10] lg:block"
          />
        ) : null}
      </div>
      <div aria-hidden className="border-t-[3px] border-fg pt-[3px]">
        <div className="border-t border-fg" />
      </div>
    </header>
  );
}
