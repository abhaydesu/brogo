"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SITE_NAME } from "@/lib/taxonomy";
import { BrandLogo } from "./brand-logo";
import { CommandMenu } from "./command-menu";
import { MoonIcon, SearchIcon, SunIcon } from "./icons";
import { useHydrated, useIdSet } from "@/lib/store";

const NAV = [
  { href: "/paths", label: "Start here" },
  { href: "/library", label: "Library" },
  { href: "/latest", label: "Latest" },
  { href: "/sources", label: "Sources" },
];

function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

function ThemeToggle() {
  const hydrated = useHydrated();
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.dataset.theme === "dark",
    () => false,
  );
  const toggle = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("brogo:theme", next);
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="pressable hover-fade inline-flex size-10 items-center justify-center border border-dashed border-transparent text-fg-3 hover:border-line hover:text-fg"
    >
      <span className="relative inline-flex size-4">
        <SunIcon className="swap absolute inset-0" data-on={hydrated && dark} />
        <MoonIcon className="swap absolute inset-0" data-on={!hydrated || !dark} />
      </span>
    </button>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { list: saved } = useIdSet("saved");
  const hydrated = useHydrated();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-dashed border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-10">
          <Link href="/" className="pressable inline-flex items-center" aria-label={`${SITE_NAME} home`}>
            <BrandLogo />
          </Link>

          <div className="flex items-center gap-6">
            <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
              {NAV.map((n) => {
                const active = isActive(n.href);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`hover-fade text-[14px] ${
                      active ? "font-medium text-fg" : "text-fg-2 hover:text-fg"
                    }`}
                  >
                    {n.label}
                  </Link>
                );
              })}
              <Link
                href="/saved"
                aria-current={isActive("/saved") ? "page" : undefined}
                className={`hover-fade inline-flex items-center gap-1.5 text-[14px] ${
                  isActive("/saved") ? "font-medium text-fg" : "text-fg-2 hover:text-fg"
                }`}
              >
                Saved
                {hydrated && saved.length ? (
                  <span className="border border-dashed border-line-strong px-1.5 py-[1px] font-mono text-[10.5px] text-fg tabular-nums">
                    {saved.length}
                  </span>
                ) : null}
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="pressable hover-fade btn-ink hidden h-10 items-center gap-2.5 px-5 font-serif text-[13.5px] font-normal tracking-[-0.01em] text-ink-fg hover:opacity-90 sm:inline-flex"
              >
                <span>Search index</span>
                <kbd className="font-mono text-[10.5px] opacity-65">⌘K</kbd>
              </button>
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Search"
                className="pressable hover-fade inline-flex size-10 items-center justify-center bg-ink text-ink-fg sm:hidden"
              >
                <SearchIcon />
              </button>
              <ThemeToggle />
            </div>
          </div>
        </div>

        <nav aria-label="Primary mobile" className="no-scrollbar flex gap-1 overflow-x-auto border-t border-dashed border-line px-4 py-1.5 md:hidden">
          {[...NAV, { href: "/saved", label: hydrated && saved.length ? `Saved (${saved.length})` : "Saved" }].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={`shrink-0 px-3 py-1 text-[13px] ${
                isActive(n.href) ? "bg-ink font-serif text-ink-fg" : "text-fg-2"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      {open ? <CommandMenu onClose={() => setOpen(false)} /> : null}
    </>
  );
}
