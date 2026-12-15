"use client";

import type { ReactNode } from "react";
import { primaryButtonClassName, secondaryButtonClassName } from "./ui";

/**
 * Small modal confirm used by admin actions (kill switch, refund
 * approve/reject/request). Children carry any extra input (reason).
 */
export function ConfirmDialog({
  title,
  confirmLabel,
  busy,
  error,
  onConfirm,
  onCancel,
  children,
}: {
  title: string;
  confirmLabel: string;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="presentation"
      onClick={busy ? undefined : onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-[1.75rem] bg-paper p-6 text-ink shadow-lift sm:rounded-[2rem] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <div className="mt-3 text-sm leading-6 text-ink-soft">
          {children}
        </div>
        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-xl bg-red-bg px-3 py-2.5 text-sm leading-6 text-red"
          >
            {error}
          </div>
        ) : null}
        <div className="mt-6 flex gap-2.5 sm:flex-wrap sm:justify-end sm:gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className={`${secondaryButtonClassName} flex-1 sm:flex-none`}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`${primaryButtonClassName} flex-1 sm:flex-none`}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
