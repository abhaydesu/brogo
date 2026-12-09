import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, PageShell } from "@/components/bits";

export const metadata: Metadata = {
  title: "How we choose",
  description: "What makes a paper or engineering blog worth your time, and how to read one.",
};

const CRITERIA = [
  {
    t: "It stood the test of time",
    d: "Conference \"test of time\" awards (FOCS, SIGOPS, VLDB, NeurIPS and others) judge papers years later by lasting, broad, still-relevant impact, not by how they looked at publication. We use the same standard. Citation counts help, but they're a weak signal on their own.",
  },
  {
    t: "It's on many independent lists",
    d: "Reading lists from courses like MIT 6.5840, CMU 15-445, Stanford CS336 and Berkeley CS262, plus practitioner canons such as the reconstructed Ilya Sutskever list. When separate experts keep picking the same paper, that tells you something.",
  },
  {
    t: "It's clear",
    d: "A great paper states its question, its contribution over prior work, and its limitations. A great blog post shows its reasoning: the alternatives considered, the numbers, the mistakes.",
  },
  {
    t: "Recent work has to earn it",
    d: "Newer entries need a best-paper award, unusually broad adoption, or a place as the primary source for a technique that's now everywhere.",
  },
];

const PASSES = [
  {
    n: "01",
    t: "First pass · 10 minutes",
    d: "Read the title, abstract, introduction, section headings and conclusion. Glance at the figures. Decide whether it's worth more of your time.",
  },
  {
    n: "02",
    t: "Second pass · about an hour",
    d: "Read it properly, but skip the proofs. Look carefully at the diagrams and graphs. Note any terms you don't know and the references worth following.",
  },
  {
    n: "03",
    t: "Third pass · a few hours",
    d: "Re-implement it, in your head or in code. Challenge every assumption. This is where the build exercises on this site come in.",
  },
];

export default function AboutPage() {
  return (
    <PageShell narrow>
      <PageHeader kicker="Method · editorial standard" title="How we choose what's here">
        There are hundreds of thousands of new papers every year and endless engineering blogs. This site tries
        to be the opposite of a firehose: a small, opinionated set that&apos;s worth the time.
      </PageHeader>

      <section className="mt-10">
        <h2 className="font-serif text-[28px] font-normal tracking-[-0.02em] text-fg">
          What makes something essential
        </h2>
        <ol className="mt-6 divide-y divide-dashed divide-line border-y border-dashed border-line">
          {CRITERIA.map((c, i) => (
            <li key={c.t} className="grid grid-cols-[36px_1fr] py-5">
              <span className="pt-1 font-mono text-[11.5px] text-fg-3 tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="font-serif text-[20px] font-normal text-fg">{c.t}</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-fg-2">{c.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="passes" className="mt-16 scroll-mt-24">
        <h2 className="font-serif text-[28px] font-normal tracking-[-0.02em] text-fg">
          New to reading papers? Use three passes
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-fg-2">
          From S. Keshav&apos;s widely used guide,{" "}
          <a
            href="https://web.stanford.edu/class/ee384m/Handouts/HowtoReadPaper.pdf"
            target="_blank"
            rel="noreferrer"
            className="text-accent underline decoration-accent-bright/60 underline-offset-4 hover:decoration-accent"
          >
            How to Read a Paper
          </a>
          . You almost never read a paper once, start to finish.
        </p>
        <ol className="mt-6 divide-y divide-dashed divide-white/20 cobalt-weave text-white">
          {PASSES.map((p) => (
            <li key={p.t} className="relative z-10 p-6">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/70">Pass {p.n}</p>
              <p className="mt-1.5 font-serif text-[22px] font-normal text-white">{p.t}</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/85">{p.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16">
        <h2 className="font-serif text-[28px] font-normal tracking-[-0.02em] text-fg">Engineering blogs</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-fg-2">
          The best company blogs share real architecture, honest tradeoffs and their own outages. We favor teams
          that publish detailed incident reports and explain the alternatives they rejected, and independent
          writers with years of consistent depth. The{" "}
          <Link href="/sources" className="text-accent underline decoration-accent-bright/60 underline-offset-4 hover:decoration-accent">
            full list of sources
          </Link>{" "}
          says why each one is there.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="font-serif text-[28px] font-normal tracking-[-0.02em] text-fg">Levels</h2>
        <dl className="mt-4 divide-y divide-dashed divide-line border-y border-dashed border-line text-[15px] leading-relaxed">
          <div className="py-3.5">
            <dt className="inline font-mono text-[11px] uppercase tracking-[0.1em] text-fg">Beginner // </dt>
            <dd className="inline text-fg-2">readable with general programming experience. No math or field background needed.</dd>
          </div>
          <div className="py-3.5">
            <dt className="inline font-mono text-[11px] uppercase tracking-[0.1em] text-fg">Intermediate // </dt>
            <dd className="inline text-fg-2">assumes you&apos;ve built things in the area or read its beginner material.</dd>
          </div>
          <div className="py-3.5">
            <dt className="inline font-mono text-[11px] uppercase tracking-[0.1em] text-fg">Advanced // </dt>
            <dd className="inline text-fg-2">dense or math-heavy. Expect to read it more than once.</dd>
          </div>
        </dl>
      </section>
    </PageShell>
  );
}
