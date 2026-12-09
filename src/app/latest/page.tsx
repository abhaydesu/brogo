import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, PageShell } from "@/components/bits";
import { LatestBrowser, type LatestInitial } from "@/components/latest-browser";
import { getLatest } from "@/lib/feed";
import { SOURCES } from "@/lib/sources";
import { FIELDS, LEVELS } from "@/lib/taxonomy";

export const metadata: Metadata = {
  title: "Latest",
  description: "New posts and papers from the best engineering teams, research labs and writers, refreshed hourly.",
};

function pick<T extends string>(v: string | string[] | undefined, allowed: readonly string[], fallback: T): T {
  const s = Array.isArray(v) ? v[0] : v;
  return s && allowed.includes(s) ? (s as T) : fallback;
}

const SOURCE_OPTIONS = SOURCES.map((s) => ({ id: s.id, name: s.name }));

async function Feed({ searchParams }: { searchParams: PageProps<"/latest">["searchParams"] }) {
  const [feed, sp] = await Promise.all([getLatest(), searchParams]);
  const initial: LatestInitial = {
    field: pick(sp.field, FIELDS.map((f) => f.id), "all"),
    level: pick(sp.level, LEVELS.map((l) => l.id), "all"),
    kind: pick(sp.kind, ["blog", "paper"], "all"),
    source: pick(sp.source, SOURCES.map((s) => s.id), "all"),
  };
  return (
    <>
      <p className="pt-5 pb-6 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-3">
        Pulled from <span className="text-fg">{feed.okSources}</span> of {feed.totalSources} sources · refreshed hourly
      </p>
      <LatestBrowser items={feed.items} fetchedAt={feed.fetchedAt} initial={initial} sources={SOURCE_OPTIONS} />
    </>
  );
}

function FeedSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading latest posts">
      <div className="h-[170px] border-b border-dashed border-line" />
      <ul className="pt-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <li key={i} className="border-t border-dashed border-line py-5 first:border-t-0">
            <div className="h-3 w-40 bg-surface-3" />
            <div className="mt-3 h-5 w-[80%] bg-surface-3" />
            <div className="mt-2 h-4 w-[60%] bg-surface-2" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function LatestPage(props: PageProps<"/latest">) {
  return (
    <PageShell>
      <PageHeader kicker="Live · refreshed hourly" title="What's new" live plate="wire">
        Fresh posts from the engineering teams, research labs and writers worth following, plus the AI
        papers the research community is upvoting today. Each one is tagged by field and level.{" "}
        <Link href="/sources" className="text-accent underline decoration-accent-bright/60 underline-offset-4 hover:decoration-accent">
          See who we follow and why.
        </Link>
      </PageHeader>
      <Suspense fallback={<FeedSkeleton />}>
        <Feed searchParams={props.searchParams} />
      </Suspense>
    </PageShell>
  );
}
