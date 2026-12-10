"use client";

import { useHydrated, useIdSet } from "@/lib/store";

export function PathProgress({
  ids,
  size = "md",
  inverted = false,
}: {
  ids: string[];
  size?: "sm" | "md";
  inverted?: boolean;
}) {
  const { list } = useIdSet("read");
  const hydrated = useHydrated();
  const done = hydrated ? ids.filter((id) => list.includes(id)).length : 0;
  const pct = ids.length ? done / ids.length : 0;
  return (
    <div className={size === "sm" ? "w-full" : "w-full max-w-[360px]"}>
      <div
        className={`flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.08em] ${
          inverted ? "text-white/70" : "text-fg-3"
        }`}
      >
        <span>
          <span className={`tabular-nums ${inverted ? "text-white" : "text-fg"}`}>{done}</span> of{" "}
          <span className="tabular-nums">{ids.length}</span> read
        </span>
        {size === "md" ? <span className="tabular-nums">{Math.round(pct * 100)}%</span> : null}
      </div>
      <div className={`mt-2 h-[3px] overflow-hidden ${inverted ? "bg-white/20" : "bg-surface-3"}`}>
        <div
          className={`progress-fill h-full ${inverted ? "bg-[#f2c45a]" : "bg-accent-bright"}`}
          style={{ transform: `scaleX(${pct})` }}
        />
      </div>
    </div>
  );
}
