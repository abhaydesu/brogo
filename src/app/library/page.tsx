import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, PageShell } from "@/components/bits";
import { DEFAULT_FILTERS, LibraryBrowser, type LibraryFilters } from "@/components/library-browser";
import { LIBRARY } from "@/lib/library";
import { FIELDS, GOALS, LEVELS } from "@/lib/taxonomy";

export const metadata: Metadata = {
  title: "Library",
  description: "The papers and engineering posts every engineer should know, filterable by field, level and goal.",
};

function pick<T extends string>(v: string | string[] | undefined, allowed: readonly string[], fallback: T): T {
  const s = Array.isArray(v) ? v[0] : v;
  return s && allowed.includes(s) ? (s as T) : fallback;
}

async function Browser({ searchParams }: { searchParams: PageProps<"/library">["searchParams"] }) {
  const sp = await searchParams;
  const initial: LibraryFilters = {
    field: pick(sp.field, FIELDS.map((f) => f.id), "all"),
    level: pick(sp.level, LEVELS.map((l) => l.id), "all"),
    goal: pick(sp.goal, GOALS.map((g) => g.id), "all"),
    type: pick(sp.type, ["paper", "blog", "talk"], "all"),
    sort: pick(sp.sort, ["recommended", "newest", "oldest", "shortest"], "recommended"),
    essential: sp.essential === "true",
    q: typeof sp.q === "string" ? sp.q : "",
  };
  return <LibraryBrowser items={LIBRARY} initial={initial} />;
}

export default function LibraryPage(props: PageProps<"/library">) {
  const essentials = LIBRARY.filter((i) => i.essential).length;
  return (
    <PageShell>
      <PageHeader kicker={`${LIBRARY.length} readings · ${essentials} essentials`} title="The Library" plate="chicago">
        The papers and posts that shaped how software is built, each with a plain-language summary, why it
        matters, and often something to build. Filter by field, experience and what you want to get better at.
      </PageHeader>
      <Suspense fallback={<LibraryBrowser items={LIBRARY} initial={DEFAULT_FILTERS} />}>
        <Browser searchParams={props.searchParams} />
      </Suspense>
    </PageShell>
  );
}
