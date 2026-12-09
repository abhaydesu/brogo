"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny per-browser store on top of localStorage. Used only for personal
 * conveniences (saved items, what you've read, your preferences), so it fails
 * soft: private windows or blocked storage just behave like an empty list.
 */

const listeners = new Set<() => void>();
const cache = new Map<string, string | null>();

function read(key: string): string | null {
  if (cache.has(key)) return cache.get(key)!;
  let v: string | null = null;
  try {
    v = window.localStorage.getItem(key);
  } catch {}
  cache.set(key, v);
  return v;
}

function write(key: string, value: string) {
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key) cache.delete(e.key);
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY = "[]";

function useRaw(key: string, fallback: string) {
  return useSyncExternalStore(
    subscribe,
    () => read(key) ?? fallback,
    () => fallback,
  );
}

function parseList(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

const listCache = new Map<string, string[]>();
function stableList(raw: string) {
  let v = listCache.get(raw);
  if (!v) {
    v = parseList(raw);
    listCache.set(raw, v);
  }
  return v;
}

export function useIdSet(key: "saved" | "read") {
  const storageKey = `brogo:${key}`;
  const raw = useRaw(storageKey, EMPTY);
  const list = stableList(raw);

  const has = useCallback((id: string) => list.includes(id), [list]);
  const toggle = useCallback(
    (id: string, force?: boolean) => {
      const current = parseList(read(storageKey) ?? EMPTY);
      const on = force ?? !current.includes(id);
      const next = on ? Array.from(new Set([...current, id])) : current.filter((x) => x !== id);
      write(storageKey, JSON.stringify(next));
    },
    [storageKey],
  );

  return { list, has, toggle };
}

export type Prefs = { field: string; level: string };
const DEFAULT_PREFS = JSON.stringify({ field: "llms", level: "beginner" });

export function usePrefs() {
  const raw = useRaw("brogo:prefs", DEFAULT_PREFS);
  let prefs: Prefs;
  try {
    prefs = JSON.parse(raw);
  } catch {
    prefs = JSON.parse(DEFAULT_PREFS);
  }
  const set = useCallback((next: Partial<Prefs>) => {
    let cur: Prefs;
    try {
      cur = JSON.parse(read("brogo:prefs") ?? DEFAULT_PREFS);
    } catch {
      cur = JSON.parse(DEFAULT_PREFS);
    }
    write("brogo:prefs", JSON.stringify({ ...cur, ...next }));
  }, []);
  return [prefs, set] as const;
}

/** True only after hydration, for UI that depends on stored state. */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
