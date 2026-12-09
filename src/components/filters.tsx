"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dropdown } from "./dropdown";
import { SearchIcon, XIcon } from "./icons";

export type Option<T extends string> = { id: T; label: string; count?: number };

export function Chips<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | "all";
  options: Option<T>[];
  onChange: (v: T | "all") => void;
}) {
  const all: Option<T | "all">[] = [{ id: "all", label: "All" }, ...options];
  return (
    <div role="radiogroup" aria-label={label} className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
      {all.map((o) => {
        const on = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`pressable hover-fade inline-flex h-8 shrink-0 items-center gap-1.5 border border-dashed px-3 text-[13px] ${
              on
                ? "border-ink bg-ink text-ink-fg"
                : "border-line bg-surface text-fg-2 hover:border-fg hover:text-fg"
            }`}
          >
            {o.label}
            {typeof o.count === "number" ? (
              <span className={`font-mono tabular-nums text-[10.5px] ${on ? "opacity-70" : "text-fg-3"}`}>{o.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex h-9 items-center border border-dashed border-line bg-surface-2 p-[2px]">
      {options.map((o) => {
        const on = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`pressable h-full px-3 text-[13px] transition-[background-color,color] duration-150 ${
              on ? "bg-ink text-ink-fg" : "text-fg-2 hover:text-fg"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <Dropdown
      label={label}
      value={value}
      options={options.map((o) => ({ id: o.id, label: o.label, meta: o.count }))}
      onChange={onChange}
      variant="compact"
      minMenuWidth={220}
      renderTrigger={({ open, current, ref, onClick, onKeyDown, ...aria }) => (
        <button
          ref={ref}
          type="button"
          onClick={onClick}
          onKeyDown={onKeyDown}
          {...aria}
          className={`pressable hover-fade inline-flex h-9 cursor-pointer items-center gap-2.5 border border-dashed bg-surface pr-2.5 pl-3 text-[13px] text-fg ${
            open ? "border-fg bg-surface-2/60" : "border-line hover:border-fg"
          }`}
        >
          <span className="truncate">{current?.label}</span>
          <svg
            aria-hidden
            width="10"
            height="10"
            viewBox="0 0 10 10"
            className={`shrink-0 text-fg-3 transition-transform duration-150 ease-[var(--ease-out)] ${
              open ? "rotate-180 text-fg" : ""
            }`}
          >
            <path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
          </svg>
        </button>
      )}
    />
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="relative flex h-10 w-full items-center sm:max-w-[340px]">
      <SearchIcon className="pointer-events-none absolute left-3 text-fg-3" />
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type="search"
        className="hover-fade h-10 w-full border border-dashed border-line bg-surface pr-9 pl-9 text-[14px] text-fg placeholder:text-fg-3 hover:border-line-strong focus:border-fg focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            ref.current?.focus();
          }}
          aria-label="Clear search"
          className="pressable absolute right-2 inline-flex size-6 items-center justify-center text-fg-3 hover:text-fg"
        >
          <XIcon className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[120px_1fr] sm:items-center sm:gap-4">
      <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function useFirstPaint(ms = 700) {
  const [first, setFirst] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setFirst(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return first;
}

export function EmptyState({ children, onReset }: { children: ReactNode; onReset?: () => void }) {
  return (
    <div className="border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
      <p className="text-[15px] text-fg-2">{children}</p>
      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="pressable hover-fade mt-5 inline-flex h-10 items-center bg-ink px-5 font-serif text-[14px] font-normal text-ink-fg hover:opacity-90"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
}
