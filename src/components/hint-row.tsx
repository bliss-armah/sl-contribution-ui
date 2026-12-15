"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Info } from "lucide-react";

export function HintRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        <button
          type="button"
          aria-label={label}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className={`-my-2 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-sand ${
            open ? "text-ink" : "text-ink-soft"
          }`}
        >
          <Info aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      {open ? (
        <div
          id={panelId}
          role="note"
          className="absolute inset-x-0 top-full z-30 mt-1 rounded-2xl bg-ink-fixed px-4 py-3 text-sm leading-6 text-cream-fixed shadow-lift"
        >
          {hint}
        </div>
      ) : null}
    </div>
  );
}
