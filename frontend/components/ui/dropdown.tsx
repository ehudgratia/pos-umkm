"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type DropdownOption = {
  value: string;
  label: string;
};

export function Dropdown({
  id,
  value,
  options,
  onValueChange,
  labelledBy,
  disabled = false,
  className,
}: {
  id: string;
  value: string;
  options: DropdownOption[];
  onValueChange: (value: string) => void;
  labelledBy?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const focusOnOpen = useRef<number | null>(null);
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || focusOnOpen.current === null) return;
    optionRefs.current[focusOnOpen.current]?.focus();
    focusOnOpen.current = null;
  }, [open]);

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const index = event.key === "ArrowDown" ? 0 : options.length - 1;
      if (open) {
        optionRefs.current[index]?.focus();
      } else {
        focusOnOpen.current = index;
        setOpen(true);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  function handleOptionKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const nextIndex = event.key === "ArrowDown" ? Math.min(index + 1, options.length - 1) : Math.max(index - 1, 0);
      optionRefs.current[nextIndex]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      optionRefs.current[event.key === "Home" ? 0 : options.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  function selectOption(option: DropdownOption) {
    onValueChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div ref={containerRef} className={cn("w-full", className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-listbox` : undefined}
        aria-labelledby={labelledBy}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
        className="flex h-11 w-full items-center justify-between rounded-md border border-ink/40 bg-card px-3 text-left text-base text-ink transition-colors hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60 md:h-10 md:text-sm"
      >
        <span className="truncate">{selectedOption?.label ?? "Pilih..."}</span>
        <svg
          aria-hidden="true"
          className={cn("ml-3 size-4 shrink-0 transition-transform", open && "rotate-180")}
          viewBox="0 0 16 16"
          fill="none"
        >
          <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <div
          id={`${id}-listbox`}
          role="listbox"
          aria-labelledby={labelledBy}
          className="mt-1 max-h-40 overflow-y-auto rounded-md border border-line bg-card p-1 text-ink shadow-md"
        >
          {options.map((option, index) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => selectOption(option)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                className={cn(
                  "flex min-h-9 w-full items-center justify-between rounded px-3 py-2 text-left text-sm transition-colors hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  selected ? "bg-tint font-medium text-ink" : "text-ink",
                )}
              >
                <span className="truncate">{option.label}</span>
                {selected ? <span aria-hidden="true" className="ml-3 size-2 shrink-0 rounded-full bg-accent" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
