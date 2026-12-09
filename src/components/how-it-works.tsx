"use client";

import { useState } from "react";
import { Plate, windowStyle, type Win } from "./art";
import { Kicker } from "./bits";

const HIDDEN = (tone: Win["tone"]): Win => ({ x: 50, y: 50, w: 0, h: 0, tone });

const STEPS: {
  id: string;
  kicker: string;
  title: string;
  body: string;
  stat: string;
  statLabel: string;
  caption: string;
  windows: [Win, Win, Win, Win];
}[] = [
  {
    id: "pick",
    kicker: "Pick a topic",
    title: "Choose a topic and your level",
    body: "brogo shows you a reading path and the best first readings for you.",
    stat: "10 sec",
    statLabel: "To get your path",
    caption: "Step 01 · Matched to your level",
    windows: [
      { x: 10, y: 5, w: 80, h: 17, tone: "deep" },
      { x: 10, y: 23, w: 80, h: 4, tone: "verdi" },
      { x: 3, y: 82, w: 8, h: 10, tone: "oxide" },
      HIDDEN("paper"),
    ],
  },
  {
    id: "brief",
    kicker: "Read the summary",
    title: "Get the idea before the original",
    body: "Every reading has a short plain-English summary and its key ideas.",
    stat: "133",
    statLabel: "Summaries",
    caption: "Step 02 · Summary & key ideas",
    windows: [
      { x: 31, y: 27, w: 38, h: 48, tone: "deep" },
      { x: 9, y: 30, w: 18, h: 42, tone: "verdi" },
      { x: 74, y: 30, w: 9, h: 10, tone: "oxide" },
      HIDDEN("paper"),
    ],
  },
  {
    id: "build",
    kicker: "Read, then build",
    title: "Follow the path step by step",
    body: "Each step has two or three readings and a small project to build.",
    stat: "9 paths",
    statLabel: "Read, then build",
    caption: "Step 03 · Hands-on retention",
    windows: [
      { x: 8, y: 52, w: 38, h: 32, tone: "deep" },
      { x: 50, y: 18, w: 14, h: 14, tone: "verdi" },
      { x: 64, y: 18, w: 14, h: 14, tone: "oxide" },
      { x: 52, y: 56, w: 32, h: 24, tone: "paper" },
    ],
  },
  {
    id: "live",
    kicker: "Stay current",
    title: "Keep up in one place",
    body: "The Latest page collects new posts from 55 engineering teams and labs, every hour.",
    stat: "55 teams",
    statLabel: "Tracked hourly",
    caption: "Step 04 · Latest",
    windows: [
      { x: 8, y: 10, w: 26, h: 12, tone: "deep" },
      { x: 37, y: 30, w: 26, h: 12, tone: "verdi" },
      { x: 66, y: 50, w: 10, h: 12, tone: "oxide" },
      { x: 20, y: 68, w: 30, h: 12, tone: "paper" },
    ],
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = STEPS[active];

  return (
    <section
      id="how"
      className="carbon-weave scroll-mt-16 text-[#e8f2f3]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative z-10 mx-auto max-w-[1296px] px-5 py-20 sm:px-10 sm:py-28">
        <div className={`grid border border-white/12 lg:grid-cols-2 ${paused ? "autoplay-paused" : ""}`}>
          {/* Left: copy + autoplaying steps */}
          <div className="border-b border-white/12 p-7 sm:p-12 lg:border-r lg:border-b-0">
            <Kicker inverted>How brogo works</Kicker>
            <h2 className="mt-6 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-white sm:text-[48px]">
              Four simple steps.
            </h2>

            <ol className="mt-12">
              {STEPS.map((s, idx) => {
                const on = idx === active;
                return (
                  <li key={s.id} className={idx ? "border-t border-white/12" : ""}>
                    <button
                      type="button"
                      onClick={() => setActive(idx)}
                      aria-expanded={on}
                      className="flex w-full items-center gap-2.5 py-5 text-left font-mono text-[11px] tracking-[0.14em] uppercase"
                    >
                      <span className={`inline-block size-[5px] ${on ? "bg-verdi" : "bg-white/30"}`} />
                      <span className={`hover-fade ${on ? "text-white" : "text-white/45 hover:text-white/80"}`}>
                        <span className="tabular-nums">0{idx + 1}</span> · {s.kicker}
                      </span>
                    </button>
                    {on ? (
                      <div className="fade-in -mt-1 pb-6">
                        <h3 className="font-serif text-[28px] font-normal leading-[1.12] tracking-[-0.02em] text-white">
                          {s.title}
                        </h3>
                        <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-white/58">{s.body}</p>
                        <div className="mt-6 h-[2px] w-full max-w-[420px] bg-white/10">
                          <div
                            key={s.id}
                            className="autoplay-bar spectrum-rule h-full"
                            onAnimationEnd={() => setActive((a) => (a + 1) % STEPS.length)}
                          />
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right: the plate as a 3D slab, windows move per pass */}
          <div className="relative min-h-[520px] overflow-hidden bg-[#03100f]/60 sm:min-h-[560px]" aria-hidden>
            {/* Inner dashed registration rails */}
            <span className="absolute inset-y-0 left-6 border-l border-dashed border-white/10 sm:left-10" />
            <span className="absolute inset-y-0 right-6 border-l border-dashed border-white/10 sm:right-10" />
            <span className="absolute inset-x-0 top-8 border-t border-dashed border-white/10" />
            <span className="absolute inset-x-0 bottom-8 border-t border-dashed border-white/10" />
            <p className="absolute top-11 left-9 font-mono text-[10px] tracking-[0.14em] text-white/35 uppercase sm:left-14">
              Plate 03 · Elevation, 1886
            </p>
            <p className="absolute top-11 right-9 font-mono text-[10px] tracking-[0.14em] text-white/35 uppercase tabular-nums sm:right-14">
              0{active + 1} / 04
            </p>

            <div className="absolute inset-0 [perspective:1600px]">
              <div
                className="absolute top-[38%] left-[50%] sm:top-[43%] aspect-[843/732] w-[min(56%,380px)] [transform-style:preserve-3d]"
                style={{ transform: "translate(-50%, -50%) rotateX(54deg) rotateZ(-34deg)" }}
              >
                {/* Ground shadow */}
                <span
                  className="absolute inset-0 bg-black/70 blur-xl"
                  style={{ transform: "translateZ(-60px) translate(8%, 10%)" }}
                />
                {/* Thickness */}
                <span
                  className="absolute top-full left-0 h-[26px] w-full origin-top bg-[#0b5a63]"
                  style={{ transform: "rotateX(-90deg)" }}
                />
                <span
                  className="absolute top-0 left-full h-full w-[26px] origin-left bg-[#063a41]"
                  style={{ transform: "rotateY(90deg)" }}
                />
                {/* Top face */}
                <Plate name="rookery" sizes="400px" className="absolute inset-0 outline outline-1 outline-white/25">
                  {current.windows.map((w, i) => (
                    <span key={i} className="window absolute" style={windowStyle(w)} />
                  ))}
                </Plate>
              </div>
            </div>

            {/* Indicated stat tile */}
            <div className="absolute right-9 bottom-14 left-9 border border-white/15 bg-[#041214]/90 px-5 pt-4 pb-3 backdrop-blur-sm sm:right-14 sm:left-auto sm:w-[300px]">
              <p className="font-mono text-[10px] tracking-[0.14em] text-white/40 uppercase">{current.caption}</p>
              <div className="mt-1.5 flex items-baseline justify-between gap-4">
                <span className="font-serif text-[30px] font-normal tracking-[-0.02em] text-white tabular-nums">
                  {current.stat}
                </span>
                <span className="font-mono text-[10.5px] tracking-[0.1em] text-white/55 uppercase">{current.statLabel}</span>
              </div>
              <div className="mt-3 h-[3px] w-full bg-verdi" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
