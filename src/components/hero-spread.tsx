import type { CSSProperties } from "react";
import { Plate } from "./art";

/**
 * Hero illustration: an open book lying on a cyanotype print, seen in
 * perspective. The left page is the original paper, the right page is brogo's
 * plain-English summary. Notes and stamps float above at different depths,
 * with flat callout lines naming each part. Decorative only.
 */

function Lines({ n, tone = "bg-[#0b1221]/14", widths = [92, 100, 86, 97, 74, 90, 60] }: { n: number; tone?: string; widths?: number[] }) {
  return (
    <div className="flex flex-col gap-[0.55cqw]">
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className={`block h-[0.36cqw] ${tone}`} style={{ width: `${widths[i % widths.length]}%` }} />
      ))}
    </div>
  );
}

const z = (v: string) => ({ "--z": v }) as CSSProperties;

export function HeroSpread() {
  return (
    <div
      aria-hidden
      className="relative mx-auto w-full select-none [container-type:inline-size]"
      style={{ aspectRatio: "1160 / 540" }}
    >
      {/* Perspective stage, faded at the edges like a lightbox */}
      <div
        className="absolute inset-0"
        style={{
          maskImage: "radial-gradient(120% 95% at 50% 30%, #000 54%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(120% 95% at 50% 30%, #000 54%, transparent 80%)",
        }}
      >
        <div className="absolute inset-x-[3%] top-[12%] h-[96%] [perspective:2200px] [perspective-origin:50%_-30%]">
          <div className="relative h-full w-full [transform-style:preserve-3d] [transform:rotateX(54deg)]">
            {/* Floor: the cyanotype print */}
            <Plate
              name="chicago"
              position="58% 36%"
              sizes="(min-width: 1200px) 1100px, 100vw"
              preload
              className="absolute inset-0 outline outline-1 outline-[#0b1221]/20"
              windows={[
                { x: 3, y: 8, w: 15, h: 42, tone: "deep" },
                { x: 82, y: 44, w: 14, h: 46, tone: "verdi" },
                { x: 8, y: 64, w: 7, h: 22, tone: "oxide" },
              ]}
            />

            {/* Layer 1: the open book */}
            <div className="float-layer absolute inset-0 [transform-style:preserve-3d]" style={z("2.6cqw")}>
              {/* Page block / thickness */}
              <div className="absolute top-[9%] left-[19%] h-[80%] w-[62%] translate-x-[0.5cqw] translate-y-[1.1cqw] bg-[#d4cbb5] page-edges shadow-[0_3cqw_4cqw_rgba(11,18,33,0.45)]" />
              <div className="absolute top-[9%] left-[19%] grid h-[80%] w-[62%] grid-cols-2 bg-[#faf8f1]">
                <span className="gutter-shade pointer-events-none absolute inset-y-0 left-1/2 w-[5cqw] -translate-x-1/2" />

                {/* Left page: the original paper */}
                <div className="relative p-[2cqw]">
                  <div className="flex justify-between font-mono text-[0.72cqw] tracking-[0.14em] text-[#777a83] uppercase">
                    <span>Comm. of the ACM · 1978</span>
                    <span>p. 558</span>
                  </div>
                  <p className="mt-[1cqw] font-serif text-[2cqw] leading-[1.04] tracking-[-0.03em] text-[#0b1221]">
                    Time, Clocks, and the Ordering of Events
                  </p>
                  <p className="mt-[0.5cqw] font-serif text-[0.9cqw] tracking-[0.08em] text-[#454b59] uppercase">Leslie Lamport</p>
                  <div className="mt-[1.2cqw] grid grid-cols-2 gap-[1.2cqw]">
                    <div>
                      <p className="font-serif text-[0.86cqw] leading-[1.5] text-[#454b59]">
                        The concept of one event <span className="highlight text-[#0b1221]">happening before another</span> in
                        a distributed system is examined.
                      </p>
                      <div className="mt-[0.8cqw]">
                        <Lines n={6} />
                      </div>
                    </div>
                    <div>
                      <svg viewBox="0 0 120 110" className="w-full">
                        {[22, 60, 98].map((x) => (
                          <line key={x} x1={x} y1="4" x2={x} y2="106" stroke="#0b1221" strokeOpacity=".5" strokeWidth="1" />
                        ))}
                        {[
                          [22, 18, 60, 36],
                          [60, 48, 98, 64],
                          [98, 26, 22, 74],
                          [60, 82, 22, 98],
                        ].map(([x1, y1, x2, y2], i) => (
                          <g key={i}>
                            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={i === 2 ? "#b4462f" : "#2a4f8c"} strokeWidth="1.4" />
                            <circle cx={x1} cy={y1} r="2.6" fill="#0b1221" />
                            <circle cx={x2} cy={y2} r="2.6" fill={i === 2 ? "#b4462f" : "#2a4f8c"} />
                          </g>
                        ))}
                      </svg>
                      <p className="mt-[0.3cqw] font-mono text-[0.62cqw] tracking-[0.12em] text-[#777a83] uppercase">Fig. 1 · Space–time</p>
                    </div>
                  </div>
                </div>

                {/* Right page: brogo's summary */}
                <div className="relative py-[2cqw] pr-[4cqw] pl-[2cqw]">
                  <div className="flex justify-between font-mono text-[0.72cqw] tracking-[0.14em] text-[#777a83] uppercase">
                    <span>brogo · Summary</span>
                    <span>01 / 1978</span>
                  </div>
                  <p className="mt-[1cqw] font-serif text-[1.75cqw] leading-tight tracking-[-0.02em] text-[#0b1221]">In plain words</p>
                  <p className="mt-[0.5cqw] text-[0.92cqw] leading-[1.55] text-[#454b59]">
                    Computers can&apos;t agree on the exact time. So track which event caused which instead.
                  </p>
                  <p className="mt-[1cqw] font-mono text-[0.68cqw] tracking-[0.14em] text-[#777a83] uppercase">Key ideas</p>
                  <ol className="mt-[0.4cqw] text-[0.92cqw] text-[#0b1221]">
                    {["Happened before", "Logical clocks", "A fair total order"].map((k, i) => (
                      <li key={k} className="flex gap-[0.8cqw] border-b border-[#d4cbb5] py-[0.35cqw]">
                        <span className="font-mono text-[0.75cqw] text-[#2a4f8c]">0{i + 1}</span>
                        {k}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-[1.1cqw] flex items-baseline justify-between border-t-2 border-[#0b1221] pt-[0.5cqw]">
                    <span className="font-mono text-[0.68cqw] tracking-[0.14em] text-[#777a83] uppercase">Next</span>
                    <span className="font-serif text-[1cqw] text-[#0b1221]">Paxos Made Simple →</span>
                  </p>
                  {/* The ribbon: where you stopped reading */}
                  <span className="ribbon absolute -top-[0.4cqw] right-[1.4cqw] h-[calc(100%+4cqw)] w-[1.3cqw] bg-[#b4462f] [--notch:0.8cqw]" />
                </div>
              </div>
            </div>

            {/* Layer 2: notes and stamps, floating highest */}
            <div className="float-layer delay absolute inset-0 [transform-style:preserve-3d]" style={z("9cqw")}>
              <span className="absolute top-[3%] left-[29%] bg-[#b4462f] px-[0.9cqw] py-[0.45cqw] font-mono text-[0.85cqw] tracking-[0.14em] text-[#f5f1e6] uppercase shadow-[0_1.5cqw_2cqw_rgba(11,18,33,0.3)]">
                Essential
              </span>
              <div className="absolute top-[64%] left-[6%] w-[19%] border border-white/15 bg-[#0b1221] px-[1.1cqw] pt-[0.8cqw] pb-[1cqw] shadow-[0_1.6cqw_2.4cqw_rgba(11,18,33,0.4)]">
                <p className="font-mono text-[0.68cqw] tracking-[0.14em] text-[#f2c45a] uppercase">Margin note</p>
                <p className="mt-[0.4cqw] font-serif text-[1.05cqw] leading-[1.3] text-[#f5f1e6]">
                  Order events by cause, not by clock.
                </p>
              </div>
              <span className="absolute top-[70%] left-[60%] bg-[#0b1221] px-[1cqw] py-[0.6cqw] font-mono text-[0.85cqw] tracking-[0.12em] text-[#f2c45a] uppercase shadow-[0_1.5cqw_2cqw_rgba(11,18,33,0.3)]">
                Build → A Lamport clock
              </span>
              <span className="absolute top-[22%] left-[84%] h-[2.6%] w-[11%] bg-[#f2c45a] shadow-[0_1.5cqw_2cqw_rgba(11,18,33,0.25)]" />
            </div>
          </div>
        </div>
      </div>

      {/* Callout lines (flat) */}
      <svg viewBox="0 0 1160 540" className="absolute inset-0 hidden h-full w-full text-fg sm:block" fill="none">
        <g stroke="currentColor" strokeOpacity=".35" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <polyline points="18,108 250,108 330,214" vectorEffect="non-scaling-stroke" />
          <polyline points="1142,130 940,130 812,206" vectorEffect="non-scaling-stroke" />
          <polyline points="1142,392 830,392 760,356" vectorEffect="non-scaling-stroke" />
        </g>
        <g fill="currentColor" fillOpacity=".55">
          <circle cx="330" cy="214" r="2.5" />
          <circle cx="812" cy="206" r="2.5" />
          <circle cx="760" cy="356" r="2.5" />
        </g>
      </svg>
      <div className="absolute top-[13.5%] left-[1.6%] hidden sm:block">
        <p className="flex items-center gap-1.5 text-[clamp(11px,1.15cqw,14px)] tracking-[0.04em] text-fg uppercase">
          <span className="inline-block size-[9px] border border-fg" /> Original paper
        </p>
        <p className="mt-1 font-mono text-[clamp(8.5px,0.82cqw,10.5px)] tracking-[0.16em] text-fg-3 uppercase">Lamport · 1978</p>
      </div>
      <div className="absolute top-[17.5%] right-[1.6%] hidden text-right sm:block">
        <p className="flex items-center justify-end gap-1.5 text-[clamp(11px,1.15cqw,14px)] tracking-[0.04em] text-fg uppercase">
          <span className="inline-block size-[9px] bg-oxide" /> Plain-English summary
        </p>
        <p className="mt-1 font-mono text-[clamp(8.5px,0.82cqw,10.5px)] tracking-[0.16em] text-fg-3 uppercase">For every reading</p>
      </div>
      <div className="absolute top-[66%] right-[1.6%] hidden text-right sm:block">
        <p className="flex items-center justify-end gap-1.5 text-[clamp(11px,1.15cqw,14px)] tracking-[0.04em] text-fg uppercase">
          <span className="inline-block size-[9px] bg-verdi outline outline-1 outline-fg/40" /> Build
        </p>
        <p className="mt-1 font-mono text-[clamp(8.5px,0.82cqw,10.5px)] tracking-[0.16em] text-fg-3 uppercase">One project per step</p>
      </div>
    </div>
  );
}
