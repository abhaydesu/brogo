import type { CSSProperties } from "react";
import { Plate } from "./art";

/**
 * Hero illustration: the archive laid flat in perspective. The cyanotype plate is
 * the floor; reading folios float above it at different depths, with leader-line
 * callouts in flat 2D space. Decorative only.
 */

function Lines({ n, tone = "bg-[#041214]/14", widths = [92, 100, 86, 97, 74, 90, 60] }: { n: number; tone?: string; widths?: number[] }) {
  return (
    <div className="flex flex-col gap-[0.55cqw]">
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className={`block h-[0.38cqw] ${tone}`} style={{ width: `${widths[i % widths.length]}%` }} />
      ))}
    </div>
  );
}

const z = (v: string) => ({ "--z": v }) as CSSProperties;

export function HeroStack() {
  return (
    <div
      aria-hidden
      className="relative mx-auto w-full select-none [container-type:inline-size]"
      style={{ aspectRatio: "1160 / 520" }}
    >
      {/* Perspective stage, faded at the edges like a lightbox */}
      <div
        className="absolute inset-0"
        style={{
          maskImage: "radial-gradient(120% 95% at 50% 30%, #000 52%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(120% 95% at 50% 30%, #000 52%, transparent 78%)",
        }}
      >
        <div className="absolute inset-x-[4%] top-[16%] h-[92%] [perspective:2200px] [perspective-origin:50%_-30%]">
          <div className="relative h-full w-full [transform-style:preserve-3d] [transform:rotateX(56deg)]">
            {/* Floor: cyanotype plate with colour windows */}
            <Plate
              name="chicago"
              position="58% 36%"
              sizes="(min-width: 1200px) 1100px, 100vw"
              preload
              className="absolute inset-0 outline outline-1 outline-[#041214]/20"
              windows={[
                { x: 4, y: 8, w: 21, h: 40, tone: "deep" },
                { x: 71, y: 46, w: 22, h: 44, tone: "verdi" },
                { x: 13, y: 62, w: 8, h: 22, tone: "oxide" },
              ]}
            >
              <span className="absolute inset-x-0 top-[47%] h-[0.3cqw] bg-gradient-to-r from-transparent via-[#007582] to-transparent opacity-80" />
            </Plate>

            {/* Layer 1: folios */}
            <div className="float-layer absolute inset-0 [transform-style:preserve-3d]" style={z("4.5cqw")}>
              {/* Folio A: the paper */}
              <div className="folio absolute top-[6%] left-[8%] h-[52%] w-[29%] bg-[#f7fafa] p-[1.4cqw] shadow-[0_2cqw_3cqw_rgba(4,18,20,0.25)] [--fold:2.4cqw]">
                <p className="font-mono text-[0.78cqw] tracking-[0.14em] text-[#687e82] uppercase">Paper · 1978 · Distributed</p>
                <p className="mt-[0.8cqw] font-serif text-[2.05cqw] leading-[1.02] tracking-[-0.03em] text-[#041214]">
                  Time, Clocks, and the Ordering of Events
                </p>
                <div className="mt-[1.2cqw]">
                  <Lines n={6} />
                </div>
                <div className="mt-[1.2cqw] flex gap-[0.8cqw]">
                  <span className="block h-[3.2cqw] w-[40%] bg-[#007582]/18 outline outline-1 outline-[#007582]/40" />
                  <span className="block h-[3.2cqw] flex-1">
                    <Lines n={3} />
                  </span>
                </div>
              </div>

              {/* Folio B: the figure */}
              <div className="folio absolute top-[20%] left-[40.5%] h-[56%] w-[22%] bg-[#eef4f4] p-[1.2cqw] shadow-[0_2cqw_3cqw_rgba(4,18,20,0.22)] [--fold:2cqw]">
                <p className="font-mono text-[0.75cqw] tracking-[0.14em] text-[#687e82] uppercase">Fig. 1 · Space–time</p>
                <svg viewBox="0 0 120 120" className="mt-[0.6cqw] h-[72%] w-full">
                  {[24, 60, 96].map((x) => (
                    <line key={x} x1={x} y1="6" x2={x} y2="114" stroke="#041214" strokeOpacity=".55" strokeWidth="1" />
                  ))}
                  {[
                    [24, 22, 60, 40],
                    [60, 52, 96, 68],
                    [96, 30, 24, 76],
                    [60, 86, 24, 104],
                  ].map(([x1, y1, x2, y2], i) => (
                    <g key={i}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={i === 2 ? "#9d4c42" : "#007582"} strokeWidth="1.4" />
                      <circle cx={x1} cy={y1} r="2.6" fill="#041214" />
                      <circle cx={x2} cy={y2} r="2.6" fill={i === 2 ? "#9d4c42" : "#007582"} />
                    </g>
                  ))}
                </svg>
              </div>

              {/* Folio C: the live wire */}
              <div className="absolute top-[4%] left-[66%] h-[38%] w-[27%] bg-[#041214] p-[1.3cqw] shadow-[0_2cqw_3cqw_rgba(4,18,20,0.35)]">
                <p className="flex items-center gap-[0.6cqw] font-mono text-[0.78cqw] tracking-[0.14em] text-[#aeeeda] uppercase">
                  <span className="block size-[0.6cqw] bg-[#9d4c42]" /> Live wire · hourly
                </p>
                <div className="mt-[1cqw] flex flex-col gap-[0.9cqw]">
                  {[
                    ["Cloudflare", "2h", 88],
                    ["Stripe", "5h", 72],
                    ["DeepMind", "9h", 80],
                    ["arXiv cs.DC", "1d", 64],
                  ].map(([s, t, w]) => (
                    <div key={s as string} className="border-t border-white/12 pt-[0.6cqw]">
                      <p className="flex justify-between font-mono text-[0.7cqw] tracking-[0.1em] text-white/50 uppercase">
                        <span>{s}</span>
                        <span>{t}</span>
                      </p>
                      <span className="mt-[0.4cqw] block h-[0.38cqw] bg-white/30" style={{ width: `${w}%` }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Layer 2: stamps and chips, highest */}
            <div className="float-layer delay absolute inset-0 [transform-style:preserve-3d]" style={z("10cqw")}>
              <span className="absolute top-[2%] left-[24%] bg-[#9d4c42] px-[0.9cqw] py-[0.45cqw] font-mono text-[0.85cqw] tracking-[0.14em] text-[#f1f7f8] uppercase shadow-[0_1.5cqw_2cqw_rgba(4,18,20,0.3)]">
                Essential
              </span>
              <span className="absolute top-[66%] left-[44%] bg-[#041214] px-[1cqw] py-[0.6cqw] font-mono text-[0.85cqw] tracking-[0.12em] text-[#aeeeda] uppercase shadow-[0_1.5cqw_2cqw_rgba(4,18,20,0.3)]">
                Build → 3-node Raft log
              </span>
              <span className="absolute top-[46%] left-[69%] h-[2.6%] w-[22%] bg-[#aeeeda] shadow-[0_1.5cqw_2cqw_rgba(4,18,20,0.25)]" />
            </div>
          </div>
        </div>
      </div>

      {/* Leader-line callouts (flat) */}
      <svg viewBox="0 0 1160 520" className="absolute inset-0 hidden h-full w-full text-fg sm:block" fill="none">
        <g stroke="currentColor" strokeOpacity=".35" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <polyline points="18,148 300,148 352,204" vectorEffect="non-scaling-stroke" />
          <polyline points="1142,128 900,128 850,176" vectorEffect="non-scaling-stroke" />
          <polyline points="1142,372 760,372 700,330" vectorEffect="non-scaling-stroke" />
        </g>
        <g fill="currentColor" fillOpacity=".55">
          <circle cx="352" cy="204" r="2.5" />
          <circle cx="850" cy="176" r="2.5" />
          <circle cx="700" cy="330" r="2.5" />
        </g>
      </svg>
      <div className="absolute top-[22%] left-[1.6%] hidden sm:block">
        <p className="flex items-center gap-1.5 text-[clamp(11px,1.15cqw,14px)] tracking-[0.04em] text-fg uppercase">
          <span className="inline-block size-[9px] border border-fg" /> Paper
        </p>
      </div>
      <p className="absolute top-[29.5%] left-[1.6%] hidden font-mono text-[clamp(8.5px,0.82cqw,10.5px)] tracking-[0.16em] text-fg-3 uppercase sm:block">
        Lamport · 1978
      </p>
      <div className="absolute top-[18%] right-[1.6%] hidden text-right sm:block">
        <p className="flex items-center justify-end gap-1.5 text-[clamp(11px,1.15cqw,14px)] tracking-[0.04em] text-fg uppercase">
          <span className="inline-block size-[9px] bg-oxide" /> Feed
        </p>
      </div>
      <p className="absolute top-[25.8%] right-[1.6%] hidden font-mono text-[clamp(8.5px,0.82cqw,10.5px)] tracking-[0.16em] text-fg-3 uppercase sm:block">
        55 teams · hourly
      </p>
      <div className="absolute top-[65%] right-[1.6%] hidden text-right sm:block">
        <p className="flex items-center justify-end gap-1.5 text-[clamp(11px,1.15cqw,14px)] tracking-[0.04em] text-fg uppercase">
          <span className="inline-block size-[9px] bg-verdi outline outline-1 outline-fg/40" /> Build
        </p>
      </div>
      <p className="absolute top-[72.6%] right-[1.6%] hidden font-mono text-[clamp(8.5px,0.82cqw,10.5px)] tracking-[0.16em] text-fg-3 uppercase sm:block">
        One project per module
      </p>
    </div>
  );
}
