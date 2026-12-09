"use client";

import { useHydrated, useIdSet } from "@/lib/store";
import { BookmarkIcon, CheckIcon } from "./icons";

export function SaveButton({ id, withLabel = false }: { id: string; withLabel?: boolean }) {
  const { has, toggle } = useIdSet("saved");
  const hydrated = useHydrated();
  const on = hydrated && has(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(id);
      }}
      aria-pressed={on}
      aria-label={on ? "Remove from saved" : "Save for later"}
      title={on ? "Saved" : "Save for later"}
      className={`pressable hover-fade inline-flex h-10 items-center gap-2 text-fg-2 hover:text-fg ${
        withLabel
          ? `border border-dashed px-4 text-[13px] ${
              on ? "border-fg bg-surface-2 text-fg" : "border-line bg-surface hover:border-fg"
            }`
          : "w-8 justify-center hover:bg-surface-2"
      }`}
    >
      <span className="relative inline-flex size-4">
        <BookmarkIcon className="swap absolute inset-0" data-on={!on} />
        <BookmarkIcon filled className="swap absolute inset-0 text-accent" data-on={on} />
      </span>
      {withLabel ? <span>{on ? "Saved" : "Save"}</span> : null}
    </button>
  );
}

export function ReadToggle({ id, compact = false }: { id: string; compact?: boolean }) {
  const { has, toggle } = useIdSet("read");
  const hydrated = useHydrated();
  const on = hydrated && has(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(id);
      }}
      role="checkbox"
      aria-checked={on}
      aria-label={on ? "Mark as unread" : "Mark as read"}
      data-checked={on}
      className={`pressable hover-fade inline-flex items-center gap-2 ${
        compact
          ? "size-8 justify-center hover:bg-surface-2"
          : `h-10 border border-dashed px-4 text-[13px] ${
              on ? "border-fg bg-surface-2 text-fg" : "border-line bg-surface text-fg-2 hover:border-fg hover:text-fg"
            }`
      }`}
    >
      <span
        className={`inline-flex size-4 items-center justify-center border transition-colors duration-150 ${
          on ? "border-ink bg-ink text-ink-fg" : "border-line-strong bg-surface"
        }`}
      >
        <CheckIcon className="tick size-3" strokeWidth={2} />
      </span>
      {compact ? null : <span>{on ? "Read" : "Mark as read"}</span>}
    </button>
  );
}
