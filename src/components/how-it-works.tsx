"use client";

import { useState, type ReactNode } from "react";
import { Plate, windowStyle, type Win } from "./art";
import { Kicker } from "./bits";

const HIDDEN = (tone: Win["tone"]): Win => ({ x: 50, y: 50, w: 0, h: 0, tone });

/** Colour windows on the 3D plate, moved to a new spot for each step. */
const WINDOWS: Record<string, [Win, Win, Win, Win]> = {
  pick: [
    { x: 10, y: 5, w: 80, h: 17, tone: "deep" },
    { x: 10, y: 23, w: 80, h: 4, tone: "verdi" },
    { x: 3, y: 82, w: 8, h: 10, tone: "oxide" },
    HIDDEN("paper"),
  ],
  brief: [
    { x: 31, y: 27, w: 38, h: 48, tone: "deep" },
    { x: 9, y: 30, w: 18, h: 42, tone: "verdi" },
    { x: 74, y: 30, w: 9, h: 10, tone: "oxide" },
    HIDDEN("paper"),
  ],
  build: [
    { x: 8, y: 52, w: 38, h: 32, tone: "deep" },
    { x: 50, y: 18, w: 14, h: 14, tone: "verdi" },
    { x: 64, y: 18, w: 14, h: 14, tone: "oxide" },
    { x: 52, y: 56, w: 32, h: 24, tone: "paper" },
  ],
  live: [
    { x: 8, y: 10, w: 26, h: 12, tone: "deep" },
    { x: 37, y: 30, w: 26, h: 12, tone: "verdi" },
    { x: 66, y: 50, w: 10, h: 12, tone: "oxide" },
    { x: 20, y: 68, w: 30, h: 12, tone: "paper" },
  ],
};

const STEPS: { id: string; kicker: string; title: string; body: string }[] = [
  {
    id: "pick",
    kicker: "Pick a topic",
    title: "Choose a topic and your level",
    body: "brogo shows you a reading path and the best first readings for you.",
  },
  {
    id: "brief",
    kicker: "Read the summary",
    title: "Get the idea before the original",
    body: "Every reading has a short plain-English summary and its key ideas.",
  },
  {
    id: "build",
    kicker: "Read, then build",
    title: "Follow the path step by step",
    body: "Each step has two or three readings and a small project to build.",
  },
  {
    id: "live",
    kicker: "Stay current",
    title: "Keep up in one place",
    body: "The Latest page collects new posts from 55 engineering teams and labs, every hour.",
  },
];

const mono = "font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase";

function Underlined({ children }: { children: ReactNode }) {
  return <span className="text-[#f2c45a] underline decoration-[#f2c45a]/50 underline-offset-[6px]">{children}</span>;
}

/** A small, flat picture of each step, printed on a reading slip. */
function StepSlip({ id }: { id: string }) {
  if (id === "pick") {
    return (
      <>
        <p className={mono}>Tell us where you are</p>
        <p className="mt-4 font-serif text-[26px] leading-[1.25] tracking-[-0.02em] text-white">
          I&apos;m <Underlined>just starting out</Underlined> and I want to learn <Underlined>distributed systems</Underlined>.
        </p>
        <p className={`${mono} mt-8`}>Your path</p>
        <ol className="mt-2 text-[14px] text-white">
          {["Time and order", "Agreeing on things", "Storing data safely"].map((m, i) => (
            <li key={m} className="flex gap-3 border-b border-white/12 py-2">
              <span className="font-mono text-[11px] text-[#f2c45a] tabular-nums">0{i + 1}</span>
              {m}
            </li>
          ))}
        </ol>
      </>
    );
  }
  if (id === "brief") {
    return (
      <>
        <p className={mono}>Summary · 1978</p>
        <p className="mt-3 font-serif text-[24px] leading-tight tracking-[-0.02em] text-white">
          Time, Clocks, and the Ordering of Events
        </p>
        <p className={`${mono} mt-6`}>In plain words</p>
        <p className="mt-2 text-[14px] leading-relaxed text-white/65">
          Computers can&apos;t agree on the exact time. So track{" "}
          <span className="highlight text-[#0b1221]">which event caused which</span> instead.
        </p>
        <p className={`${mono} mt-6`}>Key ideas</p>
        <ul className="mt-2 space-y-1.5 text-[14px] text-white">
          {["Happened before", "Logical clocks", "A fair total order"].map((k) => (
            <li key={k} className="flex items-center gap-2.5">
              <span className="block size-[6px] bg-[#f2c45a]" />
              {k}
            </li>
          ))}
        </ul>
      </>
    );
  }
  if (id === "build") {
    return (
      <>
        <p className={mono}>Module 02 · Agreeing on things</p>
        <ul className="mt-4 text-[14px] text-white">
          {[
            ["Paxos Made Simple", true],
            ["In Search of an Understandable Consensus Algorithm", true],
            ["Viewstamped Replication Revisited", false],
          ].map(([t, done]) => (
            <li key={t as string} className="flex items-start gap-3 border-b border-white/12 py-2.5">
              <span
                className={`mt-[3px] grid size-[14px] shrink-0 place-items-center border ${
                  done ? "border-[#f2c45a] bg-[#f2c45a] text-[#0b1221]" : "border-white/30"
                }`}
              >
                {done ? (
                  <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="m2 5 2 2 4-4" />
                  </svg>
                ) : null}
              </span>
              <span className={done ? "text-white/65 line-through decoration-white/30" : ""}>{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 border border-white/15 bg-white/[0.04] p-4">
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#e3a08d] uppercase">Then build</p>
          <p className="mt-1.5 font-serif text-[20px] leading-tight text-white">A three-node Raft log</p>
          <p className="mt-1 text-[13px] text-white/65">About an afternoon. Any language.</p>
        </div>
      </>
    );
  }
  return (
    <>
      <p className={`${mono} flex items-center gap-2`}>
        <span className="live-dot block size-[6px] bg-[#b4462f]" /> Latest · updated hourly
      </p>
      <ul className="mt-4">
        {[
          ["Cloudflare", "2h", 86],
          ["Stripe", "5h", 70],
          ["DeepMind", "9h", 78],
          ["arXiv cs.DC", "1d", 62],
        ].map(([src, t, w]) => (
          <li key={src as string} className="border-b border-white/12 py-3">
            <p className="flex justify-between font-mono text-[10px] tracking-[0.12em] text-white/45 uppercase">
              <span>{src}</span>
              <span>{t}</span>
            </p>
            <span className="mt-2 block h-[7px] bg-white/70" style={{ width: `${w}%` }} />
            <span className="mt-1.5 block h-[7px] bg-white/20" style={{ width: `${(w as number) - 30}%` }} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = STEPS[active];

  return (
    <section
      id="how"
      className="carbon-weave scroll-mt-16 text-[#ede8db]"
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

          {/* Right: the plate as a 3D slab, with the step's slip floating in front */}
          <div className="relative min-h-[600px] overflow-hidden bg-[#080e1b]/60" aria-hidden>
            {/* Registration rails */}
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
                className="absolute top-[34%] left-[62%] aspect-[843/732] w-[min(60%,380px)] [transform-style:preserve-3d]"
                style={{ transform: "translate(-50%, -50%) rotateX(54deg) rotateZ(-34deg)" }}
              >
                <span className="absolute inset-0 bg-black/70 blur-xl" style={{ transform: "translateZ(-60px) translate(8%, 10%)" }} />
                <span className="absolute top-full left-0 h-[26px] w-full origin-top bg-[#22427a]" style={{ transform: "rotateX(-90deg)" }} />
                <span className="absolute top-0 left-full h-full w-[26px] origin-left bg-[#132a52]" style={{ transform: "rotateY(90deg)" }} />
                <Plate name="rookery" sizes="400px" className="absolute inset-0 outline outline-1 outline-white/25">
                  {WINDOWS[current.id].map((w, i) => (
                    <span key={i} className="window absolute" style={windowStyle(w)} />
                  ))}
                </Plate>
              </div>
            </div>

            {/* The step, on a dark glass panel in front of the plate */}
            <div className="absolute right-6 bottom-12 left-6 sm:right-auto sm:left-12 sm:w-[380px]">
              <div
                key={current.id}
                className="fade-in border border-white/15 bg-[#0b1221]/85 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md"
              >
                <div className="flex items-center justify-between border-b border-white/12 px-5 py-3 font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase tabular-nums">
                  <span>
                    Step <span className="text-white">0{active + 1}</span> · {current.kicker}
                  </span>
                  <span className="flex gap-1" aria-hidden>
                    {STEPS.map((st, i) => (
                      <span key={st.id} className={`block h-[3px] w-4 ${i === active ? "bg-verdi" : "bg-white/20"}`} />
                    ))}
                  </span>
                </div>
                <div className="px-5 pt-4 pb-5">
                  <StepSlip id={current.id} />
                </div>
                <div className="h-[3px] w-full bg-verdi" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
