import type { Metadata } from "next";
import Link from "next/link";
import { Plate } from "@/components/art";
import { notFound } from "next/navigation";
import { Dot, Kicker, LevelMeter, PageShell, formatMinutes } from "@/components/bits";
import { ArrowLeft, ArrowRight, ArrowUpRight, HammerIcon } from "@/components/icons";
import { ReadToggle } from "@/components/item-actions";
import { PathProgress } from "@/components/path-progress";
import { libraryById, type LibraryItem } from "@/lib/library";
import { PATHS, pathBySlug, pathItemIds } from "@/lib/paths";
import { fieldById } from "@/lib/taxonomy";

export function generateStaticParams() {
  return PATHS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/paths/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = pathBySlug[slug];
  return p ? { title: p.title, description: p.tagline } : {};
}

function ReadingRow({ item, optional }: { item: LibraryItem; optional?: boolean }) {
  return (
    <li className="row-link relative flex items-start gap-3 py-4">
      <div className="relative z-10 -ml-1.5">
        <ReadToggle id={item.id} compact />
      </div>
      <div className="min-w-0 flex-1 pt-0.5">
        <Link
          href={`/library/${item.id}`}
          className={`row-title after:absolute after:inset-0 after:content-[''] ${
            optional
              ? "text-[15px] text-fg-2"
              : "font-serif text-[20px] font-normal leading-snug tracking-[-0.015em] text-fg"
          }`}
        >
          {item.title}
        </Link>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-fg-3">
          <span className="truncate">{item.authors.split(",")[0]}{item.authors.includes(",") ? " et al." : ""}</span>
          <Dot />
          <span className="tabular-nums">{item.year}</span>
          <Dot />
          <span>{formatMinutes(item.minutes)}</span>
          <Dot />
          <LevelMeter level={item.level} />
        </p>
        {!optional ? <p className="mt-1.5 max-w-[62ch] text-[14px] leading-relaxed text-fg-2">{item.summary}</p> : null}
      </div>
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open original: ${item.title}`}
        className="pressable hover-fade relative z-10 mt-0.5 inline-flex size-8 shrink-0 items-center justify-center text-fg-3 hover:bg-surface-2 hover:text-fg"
      >
        <ArrowUpRight />
      </a>
    </li>
  );
}

export default async function PathPage({ params }: PageProps<"/paths/[slug]">) {
  const { slug } = await params;
  const path = pathBySlug[slug];
  if (!path) notFound();
  const ids = pathItemIds(path);
  const idx = PATHS.indexOf(path);
  const nextPath = PATHS[(idx + 1) % PATHS.length];

  return (
    <PageShell>
      <div className="fade-in pt-10 sm:pt-14">
        <Link href="/paths" className="hover-fade inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-3 hover:text-fg">
          <ArrowLeft className="size-3.5" /> All starter paths
        </Link>

        <header className="mt-7 grid gap-8 border-b border-dashed border-line pb-10 lg:grid-cols-[1fr_340px] lg:items-start">
          <div>
            <Kicker>
              Path {String(idx + 1).padStart(2, "0")} · {fieldById[path.field].name}
            </Kicker>
            <h1 className="mt-5 font-serif text-[38px] font-normal leading-[1.04] tracking-[-0.03em] text-fg sm:text-[50px]">
              {path.title}
            </h1>
            <p className="mt-4 max-w-[58ch] text-[16.5px] leading-relaxed text-fg-2">{path.tagline}</p>
            <Plate
              name={idx % 2 ? "rookery" : "chicago"}
              position={idx % 2 ? "50% 30%" : `${48 + idx * 4}% ${30 + idx * 4}%`}
              sizes="(min-width: 1024px) 760px, 100vw"
              className="mt-8 hidden h-[150px] sm:block"
              windows={path.modules.map((_, i) => ({
                x: 4 + i * (92 / path.modules.length),
                y: i % 2 ? 46 : 14,
                w: 92 / path.modules.length - 3,
                h: 40,
                tone: i === 0 ? "oxide" : i % 3 === 1 ? "deep" : i % 3 === 2 ? "verdi" : "paper",
              }))}
            />
          </div>
          <div className="space-y-5 border border-dashed border-line bg-surface p-6">
            <PathProgress ids={ids} />
            <dl className="space-y-3 border-t border-dashed border-line pt-4 text-[14px]">
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">Who it&apos;s for</dt>
                <dd className="mt-1 leading-relaxed text-fg-2">{path.forWho}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">By the end</dt>
                <dd className="mt-1 leading-relaxed text-fg-2">{path.outcome}</dd>
              </div>
            </dl>
          </div>
        </header>

        <div className="grid gap-10 pt-10 lg:grid-cols-[220px_1fr]">
          <nav aria-label="Modules" className="hidden lg:block">
            <ol className="sticky top-24 space-y-1 text-[13.5px]">
              {path.modules.map((m, i) => (
                <li key={m.title}>
                  <a href={`#module-${i + 1}`} className="hover-fade flex gap-3 border-l border-dashed border-transparent px-2.5 py-1.5 text-fg-2 hover:border-fg hover:text-fg">
                    <span className="font-mono text-[11px] leading-[20px] text-fg-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span>{m.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <ol className="space-y-16">
            {path.modules.map((m, i) => (
              <li key={m.title} id={`module-${i + 1}`} className="scroll-mt-24">
                <div className="flex items-center gap-3">
                  <span className="border border-dashed border-line-strong px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-2 tabular-nums">
                    Module {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="h-px flex-1 border-b border-dashed border-line" />
                </div>
                <h2 className="mt-4 font-serif text-[28px] font-normal leading-tight tracking-[-0.02em] text-fg">
                  {m.title}
                </h2>
                <p className="mt-1.5 text-[15px] text-fg-2">{m.goal}</p>

                <h3 className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">
                  Read, in this order
                </h3>
                <ul className="mt-2 divide-y divide-dashed divide-line border-t border-dashed border-line">
                  {m.read.map((id) => libraryById[id]).filter(Boolean).map((item) => (
                    <ReadingRow key={item.id} item={item} />
                  ))}
                </ul>

                <div className="obsidian-weave mt-6 border border-white/15 p-6 text-white sm:p-7">
                  <div className="relative z-10">
                    <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#aeeeda]">
                      <HammerIcon /> Build project · Pass 03
                    </p>
                    <p className="mt-2.5 font-serif text-[22px] font-normal tracking-[-0.015em] text-white">
                      {m.project.title}
                    </p>
                    <ol className="mt-4 space-y-2.5">
                      {m.project.steps.map((s, si) => (
                        <li key={si} className="grid grid-cols-[24px_1fr] text-[14.5px] leading-relaxed text-white/75">
                          <span className="pt-[3px] font-mono text-[11px] text-[#6fd3c8] tabular-nums">{si + 1}.</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ol>
                    <div className="spectrum-rule mt-6 h-[2px] w-full max-w-[260px]" />
                  </div>
                </div>

                {m.extra?.length ? (
                  <details className="group mt-5">
                    <summary className="hover-fade flex cursor-pointer list-none items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.1em] text-fg-2 hover:text-fg [&::-webkit-details-marker]:hidden">
                      <ArrowRight className="size-3.5 transition-transform duration-200 ease-[var(--ease-out)] group-open:rotate-90" />
                      Go deeper ({m.extra.length} optional)
                    </summary>
                    <ul className="mt-2 divide-y divide-dashed divide-line pl-1">
                      {m.extra.map((id) => libraryById[id]).filter(Boolean).map((item) => (
                        <ReadingRow key={item.id} item={item} optional />
                      ))}
                    </ul>
                  </details>
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-16 border-t border-dashed border-line pt-8">
          <Link
            href={`/paths/${nextPath.slug}`}
            className="card-hover pressable hover-fade flex items-center justify-between gap-4 border border-dashed border-line bg-surface p-6 hover:bg-surface-2/60"
          >
            <span>
              <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">Next starter path</span>
              <span className="mt-1.5 block font-serif text-[24px] font-normal tracking-[-0.02em] text-fg">{nextPath.title}</span>
            </span>
            <ArrowRight className="card-arrow text-fg-3" />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
