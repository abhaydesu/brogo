"use client";

import Link from "next/link";
import type { LibraryItem } from "@/lib/library";
import { useHydrated, useIdSet } from "@/lib/store";
import { Segmented } from "./filters";
import { ItemRow } from "./item-row";
import { useState } from "react";

export function SavedList({ items }: { items: LibraryItem[] }) {
  const saved = useIdSet("saved");
  const read = useIdSet("read");
  const hydrated = useHydrated();
  const [tab, setTab] = useState<"saved" | "read">("saved");

  if (!hydrated) return <div className="h-40" />;

  const ids = tab === "saved" ? saved.list : read.list;
  const list = ids.map((id) => items.find((i) => i.id === id)).filter((x): x is LibraryItem => !!x).reverse();

  return (
    <div className="pt-6">
      <div className="flex items-center justify-between border-b border-dashed border-line pb-4">
        <Segmented
          label="Show"
          value={tab}
          onChange={setTab}
          options={[
            { id: "saved", label: `To read · ${saved.list.length}` },
            { id: "read", label: `Finished · ${read.list.length}` },
          ]}
        />
      </div>
      {list.length ? (
        <ul className="pt-2">
          {list.map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
        </ul>
      ) : (
        <div className="mt-8 border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
          <p className="font-serif text-[22px] font-normal text-fg">
            {tab === "saved" ? "Nothing saved yet." : "Nothing marked as read yet."}
          </p>
          <p className="mt-2 text-[14.5px] text-fg-2">
            {tab === "saved"
              ? "Mark a paper as read or bookmark it for later and it stays right here."
              : "Tick the checkbox on a reading when you finish it. Your path progress uses it too."}
          </p>
          <Link
            href="/paths"
            className="pressable hover-fade mt-6 inline-flex h-11 items-center bg-ink px-6 font-serif text-[15px] font-normal text-ink-fg hover:opacity-90"
          >
            Find where to start
          </Link>
        </div>
      )}
    </div>
  );
}
