import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Dot, EssentialStamp, LevelMeter, PageShell, formatMinutes } from "@/components/bits";
import { ArrowLeft, ArrowRight, ArrowUpRight, HammerIcon } from "@/components/icons";
import { ReadToggle, SaveButton } from "@/components/item-actions";
import { LIBRARY, libraryById, type LibraryItem } from "@/lib/library";
import { PATHS } from "@/lib/paths";
import { fieldById, goalName } from "@/lib/taxonomy";

export function generateStaticParams() {
  return LIBRARY.map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: PageProps<"/library/[id]">): Promise<Metadata> {
  const { id } = await params;
  const item = libraryById[id];
  if (!item) return {};
  return { title: item.title, description: item.summary };
}

const LEVEL_ORDER = { beginner: 0, intermediate: 1, advanced: 2 } as const;

function related(item: LibraryItem) {
  return LIBRARY.filter((o) => o.id !== item.id && o.fields.some((f) => item.fields.includes(f)))
    .map((o) => {
      const shared = o.fields.filter((f) => item.fields.includes(f)).length;
      const step = LEVEL_ORDER[o.level] - LEVEL_ORDER[item.level];
      const score = shared * 3 + (step === 0 || step === 1 ? 2 : 0) + (o.essential ? 1 : 0);
      return { o, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.o);
}

const TYPE_LABEL = { paper: "Paper", blog: "Blog post", talk: "Talk" } as const;

export default async function ItemPage({ params }: PageProps<"/library/[id]">) {
  const { id } = await params;
  const item = libraryById[id];
  if (!item) notFound();

  const inPaths = PATHS.flatMap((p) =>
    p.modules
      .map((m, mi) => ({ p, m, mi, core: m.read.includes(item.id), extra: m.extra?.includes(item.id) }))
      .filter((x) => x.core || x.extra),
  );
  const next = related(item);

  return (
    <PageShell narrow>
      <article className="fade-in pt-10 sm:pt-14">
        <Link href="/library" className="hover-fade inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-3 hover:text-fg">
          <ArrowLeft className="size-3.5" /> Library
        </Link>

        <header className="mt-7">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-3">
            {item.essential ? <EssentialStamp /> : null}
            <span className="tabular-nums text-fg">{item.year}</span>
            <Dot />
            <span>{TYPE_LABEL[item.type]}</span>
            <Dot />
            <span>{formatMinutes(item.minutes)}</span>
          </div>
          <h1 className="mt-4 font-serif text-[36px] font-normal leading-[1.06] tracking-[-0.03em] text-balance text-fg sm:text-[46px]">
            {item.title}
          </h1>
          <p className="mt-3 text-[15.5px] text-fg-2">
            {item.authors}
            {item.org ? <span className="text-fg-3"> · {item.org}</span> : null}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2">
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="pressable hover-fade inline-flex h-10 items-center gap-1.5 bg-ink px-5 font-serif text-[14.5px] font-normal text-ink-fg hover:opacity-90"
            >
              Read the original <ArrowUpRight />
            </a>
            <SaveButton id={item.id} withLabel />
            <ReadToggle id={item.id} />
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-dashed border-line py-5 text-[13px] sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">Level</dt>
              <dd className="mt-1.5 text-fg">
                <LevelMeter level={item.level} />
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">Time</dt>
              <dd className="mt-1.5 font-mono text-fg">{formatMinutes(item.minutes)}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">Field</dt>
              <dd className="mt-1.5 flex flex-col">
                {item.fields.map((f) => (
                  <Link key={f} href={`/library?field=${f}`} className="hover-fade text-accent hover:underline hover:underline-offset-4">
                    {fieldById[f].short}
                  </Link>
                ))}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">Helps with</dt>
              <dd className="mt-1.5 flex flex-col text-fg">
                {item.goals.map((g) => (
                  <span key={g}>{goalName[g]}</span>
                ))}
              </dd>
            </div>
          </dl>
        </header>

        <div className="mt-10 space-y-10">
          <section>
            <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">In plain words</h2>
            <p className="mt-3 font-serif text-[22px] font-normal leading-[1.45] tracking-[-0.01em] text-fg">
              {item.summary}
            </p>
          </section>

          <section className="cobalt-weave border border-white/20 p-6 text-white sm:p-8">
            <div className="relative z-10">
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/75">Why it matters</h2>
              <p className="mt-3 text-[16.5px] leading-relaxed text-white">{item.why}</p>
            </div>
          </section>

          {item.ideas?.length ? (
            <section>
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">Key ideas to take away</h2>
              <ol className="mt-4 divide-y divide-dashed divide-line border-y border-dashed border-line">
                {item.ideas.map((idea, i) => (
                  <li key={i} className="grid grid-cols-[34px_1fr] py-3.5 text-[15.5px] leading-relaxed text-fg-2">
                    <span className="pt-[3px] font-mono text-[11.5px] text-fg-3 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{idea}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {item.build ? (
            <section className="obsidian-weave border border-white/15 p-6 text-white sm:p-8">
              <div className="relative z-10">
                <h2 className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#aeeeda]">
                  <HammerIcon /> Build it yourself · Pass 03
                </h2>
                <p className="mt-3 text-[16px] leading-relaxed text-white">{item.build}</p>
                <p className="mt-3 text-[13.5px] text-white/60">
                  Implementing a paper is the fastest way to understand it. Read once, build, then reread.
                </p>
                <div className="spectrum-rule mt-5 h-[2px] w-full max-w-[240px]" />
              </div>
            </section>
          ) : null}

          {inPaths.length ? (
            <section>
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">Part of a starter path</h2>
              <ul className="mt-3 space-y-2">
                {inPaths.map(({ p, m, mi, core }) => (
                  <li key={`${p.slug}-${mi}`}>
                    <Link
                      href={`/paths/${p.slug}#module-${mi + 1}`}
                      className="card-hover pressable hover-fade flex items-center justify-between gap-4 border border-dashed border-line bg-surface px-5 py-4 hover:bg-surface-2/60"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-serif text-[18px] font-normal text-fg">{p.title}</span>
                        <span className="block truncate font-mono text-[11px] text-fg-3">
                          Module {mi + 1}: {m.title} {core ? "" : "· optional deeper reading"}
                        </span>
                      </span>
                      <ArrowRight className="card-arrow shrink-0 text-fg-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {next.length ? (
            <section>
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">Read next</h2>
              <ul className="mt-3 grid border-t border-l border-dashed border-line bg-surface sm:grid-cols-2">
                {next.map((o) => (
                  <li key={o.id} className="border-r border-b border-dashed border-line">
                    <Link
                      href={`/library/${o.id}`}
                      className="card-hover pressable hover-fade flex h-full flex-col p-5 hover:bg-surface-2/60"
                    >
                      <span className="font-serif text-[18px] font-normal leading-snug text-fg">{o.title}</span>
                      <span className="mt-auto flex items-center gap-2 pt-4 font-mono text-[11px] text-fg-3">
                        <LevelMeter level={o.level} />
                        <Dot />
                        <span>{formatMinutes(o.minutes)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </article>
    </PageShell>
  );
}
