"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { CheckIcon } from "./icons";

export type DropdownOption<T extends string> = {
  id: T;
  label: string;
  meta?: string | number;
};

type Pos = {
  top?: number;
  bottom?: number;
  left: number;
  minWidth: number;
  placement: "bottom" | "top";
};

export function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = "compact",
  numbered = false,
  minMenuWidth = 220,
  renderTrigger,
}: {
  label: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (v: T) => void;
  variant?: "editorial" | "compact";
  numbered?: boolean;
  minMenuWidth?: number;
  renderTrigger: (props: {
    open: boolean;
    current: DropdownOption<T> | undefined;
    ref: React.RefObject<HTMLButtonElement | null>;
    onClick: () => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
    "aria-haspopup": "listbox";
    "aria-expanded": boolean;
    "aria-controls": string | undefined;
    "aria-label": string;
  }) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.id === value)),
  );
  const [pos, setPos] = useState<Pos | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const menuId = useId();

  const current = options.find((o) => o.id === value);

  const computePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 8;
    const pad = 12;
    const menuWidth = Math.min(Math.max(minMenuWidth, rect.width), vw - pad * 2);
    const estHeight = Math.min(340, 42 + options.length * (variant === "editorial" ? 44 : 36));

    const spaceBelow = vh - rect.bottom - gap - pad;
    const spaceAbove = rect.top - gap - pad;
    const placement: "bottom" | "top" =
      spaceBelow < Math.min(estHeight, 220) && spaceAbove > spaceBelow ? "top" : "bottom";

    let left = rect.left;
    if (left + menuWidth > vw - pad) left = vw - pad - menuWidth;
    if (left < pad) left = pad;

    if (placement === "bottom") {
      setPos({ top: rect.bottom + gap, left, minWidth: menuWidth, placement });
    } else {
      setPos({ bottom: vh - rect.top + gap, left, minWidth: menuWidth, placement });
    }
  }, [minMenuWidth, options.length, variant]);

  const openMenu = useCallback(() => {
    const idx = Math.max(0, options.findIndex((o) => o.id === value));
    setActiveIndex(idx);
    setOpen(true);
  }, [options, value]);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const selectOption = useCallback(
    (id: T) => {
      onChange(id);
      closeMenu(true);
    },
    [onChange, closeMenu],
  );

  useLayoutEffect(() => {
    if (!open) return;
    computePosition();
  }, [open, computePosition]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      closeMenu(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % options.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + options.length) % options.length);
      } else if (e.key === "Home") {
        e.preventDefault();
        setActiveIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setActiveIndex(options.length - 1);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const opt = options[activeIndex];
        if (opt) selectOption(opt.id);
      } else if (e.key === "Tab") {
        closeMenu(false);
      } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const ch = e.key.toLowerCase();
        const start = (activeIndex + 1) % options.length;
        for (let offset = 0; offset < options.length; offset++) {
          const idx = (start + offset) % options.length;
          if (options[idx].label.toLowerCase().startsWith(ch)) {
            setActiveIndex(idx);
            break;
          }
        }
      }
    };

    const onReposition = () => computePosition();

    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open, options, activeIndex, closeMenu, selectOption, computePosition]);

  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.querySelector<HTMLElement>(`[data-idx="${activeIndex}"]`);
    item?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      if (!open) {
        e.preventDefault();
        openMenu();
      }
    }
  };

  return (
    <>
      {renderTrigger({
        open,
        current,
        ref: triggerRef,
        onClick: () => (open ? closeMenu(false) : openMenu()),
        onKeyDown: handleTriggerKeyDown,
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        "aria-controls": open ? menuId : undefined,
        "aria-label": label,
      })}

      {open && pos && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="listbox"
              aria-label={label}
              style={{
                position: "fixed",
                top: pos.top,
                bottom: pos.bottom,
                left: pos.left,
                minWidth: pos.minWidth,
                maxWidth: "min(360px, calc(100vw - 24px))",
              }}
              className={`popover-in z-[70] border border-line-strong bg-surface text-fg shadow-[0_22px_48px_-14px_rgba(11,18,33,0.3)] dark:shadow-[0_24px_56px_-12px_rgba(0,0,0,0.82)] ${
                pos.placement === "top" ? "origin-bottom" : "origin-top"
              }`}
            >
              {/* Archival index header */}
              <div className="flex items-center justify-between gap-4 border-b border-dashed border-line bg-surface-2/85 px-3.5 py-2 font-mono text-[9.5px] tracking-[0.14em] text-fg-3 uppercase">
                <span>{label}</span>
                <span className="tabular-nums">{String(options.length).padStart(2, "0")}</span>
              </div>

              <ul
                ref={listRef}
                className="max-h-[min(340px,55vh)] divide-y divide-dashed divide-line/65 overflow-y-auto py-1"
              >
                {options.map((opt, idx) => {
                  const selected = opt.id === value;
                  const active = idx === activeIndex;
                  return (
                    <li key={opt.id} role="presentation">
                      <button
                        type="button"
                        role="option"
                        aria-selected={selected}
                        data-idx={idx}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => selectOption(opt.id)}
                        className={`relative flex w-full items-center justify-between gap-3 border-l-2 text-left transition-colors duration-100 ${
                          variant === "editorial" ? "px-3.5 py-2.5" : "px-3 py-2"
                        } ${
                          selected
                            ? "border-accent bg-surface-2/90 text-fg"
                            : active
                              ? "border-line-strong bg-surface-2/60 text-fg"
                              : "border-transparent text-fg-2"
                        }`}
                      >
                        <span className="flex min-w-0 items-baseline gap-2.5">
                          {numbered ? (
                            <span className="shrink-0 font-mono text-[10px] tracking-[0.08em] text-fg-3 tabular-nums">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                          ) : null}
                          <span
                            className={
                              variant === "editorial"
                                ? `truncate font-serif text-[17.5px] leading-snug tracking-[-0.015em] ${
                                    selected ? "text-accent" : "text-fg"
                                  }`
                                : `truncate text-[13.5px] leading-snug ${selected ? "font-medium text-fg" : "text-fg-2"}`
                            }
                          >
                            {opt.label}
                          </span>
                        </span>

                        <span className="flex shrink-0 items-center gap-2">
                          {opt.meta !== undefined ? (
                            <span className="font-mono text-[10px] tracking-[0.06em] text-fg-3 tabular-nums">
                              {opt.meta}
                            </span>
                          ) : null}
                          <span
                            aria-hidden
                            className={`inline-flex size-4 items-center justify-center border ${
                              selected
                                ? "border-accent bg-accent text-[#f5f1e6] dark:text-[#0b1221]"
                                : "border-transparent"
                            }`}
                          >
                            {selected ? <CheckIcon className="size-2.5" strokeWidth={2.4} /> : null}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
