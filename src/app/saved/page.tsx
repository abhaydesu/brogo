import type { Metadata } from "next";
import { PageHeader, PageShell } from "@/components/bits";
import { SavedList } from "@/components/saved-list";
import { LIBRARY } from "@/lib/library";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <PageShell>
      <PageHeader kicker="Local shelf · no account" title="Saved">
        Everything you&apos;ve bookmarked, and what you&apos;ve finished. Stored in this browser only.
      </PageHeader>
      <SavedList items={LIBRARY} />
    </PageShell>
  );
}
