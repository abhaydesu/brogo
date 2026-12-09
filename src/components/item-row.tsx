import Link from "next/link";
import type { LibraryItem } from "@/lib/library";
import { fieldById } from "@/lib/taxonomy";
import { Dot, EssentialStamp, LevelMeter, formatMinutes } from "./bits";
import { ArrowUpRight } from "./icons";
import { ReadToggle, SaveButton } from "./item-actions";

const TYPE_LABEL = { paper: "Paper", blog: "Blog", talk: "Talk" } as const;

export function ItemRow({ item, index }: { item: LibraryItem; index?: number }) {
  return (
    <li className="row-link relative grid grid-cols-[1fr_auto] gap-x-4 border-t border-dashed border-line py-5 first:border-t-0 sm:gap-x-6">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-fg-3">
          {typeof index === "number" ? (
            <>
              <span className="tabular-nums text-fg">{String(index + 1).padStart(2, "0")}</span>
              <Dot />
            </>
          ) : null}
          <span className="tabular-nums text-fg-2">{item.year}</span>
          <Dot />
          <span>{TYPE_LABEL[item.type]}</span>
          {item.essential ? (
            <>
              <Dot />
              <EssentialStamp />
            </>
          ) : null}
        </p>
        <h3 className="mt-2 font-serif text-[21px] font-normal leading-snug tracking-[-0.015em] text-fg sm:text-[22px]">
          <Link href={`/library/${item.id}`} className="row-title after:absolute after:inset-0 after:content-['']">
            {item.title}
          </Link>
        </h3>
        <p className="mt-1 truncate text-[13px] text-fg-3">
          {item.authors}
          {item.org ? ` · ${item.org}` : ""}
        </p>
        <p className="mt-2 line-clamp-2 max-w-[68ch] text-[14.5px] leading-relaxed text-fg-2">{item.summary}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-fg-3">
          <LevelMeter level={item.level} />
          <Dot />
          <span>{formatMinutes(item.minutes)}</span>
          <Dot />
          <span>{item.fields.map((f) => fieldById[f].short).join(", ")}</span>
          {item.build ? (
            <>
              <Dot />
              <span className="text-accent">Build exercise</span>
            </>
          ) : null}
        </div>
      </div>
      <div className="relative z-10 flex flex-col items-center gap-1 pt-5">
        <SaveButton id={item.id} />
        <ReadToggle id={item.id} compact />
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open original: ${item.title}`}
          title="Open original"
          className="pressable hover-fade inline-flex size-8 items-center justify-center text-fg-2 hover:bg-surface-2 hover:text-fg"
        >
          <ArrowUpRight />
        </a>
      </div>
    </li>
  );
}
