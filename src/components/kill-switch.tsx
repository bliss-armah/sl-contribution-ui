"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "./confirm-dialog";
import { parseApiError } from "@/lib/api";

/**
 * Contributions kill switch. Toggling always goes through a confirm
 * dialog that says plainly what pausing does, then PATCHes through
 * the route-handler proxy (cookie token stays server-side).
 */
export function KillSwitch({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contributionsEnabled: !enabled }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(
          parseApiError(body, "The setting could not be changed.").message,
        );
        return;
      }
      setConfirming(false);
      setNotice(
        enabled
          ? "Contributions are now paused. No new contributions can be started; payments already at checkout may still complete."
          : "Contributions are open again.",
      );
      router.refresh();
    } catch {
      setError("Could not reach the service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">Contributions</h2>
          <p className="mt-1 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            {enabled
              ? "Open. People can contribute to active campaigns."
              : "Paused. No new contributions can be started; payments already at checkout may still complete."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Contributions enabled"
          onClick={() => {
            setError(null);
            setConfirming(true);
          }}
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${
            enabled
              ? "bg-emerald-600 dark:bg-emerald-500"
              : "bg-zinc-300 dark:bg-zinc-700"
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
              enabled ? "left-7" : "left-1"
            }`}
          />
        </button>
      </div>
      {notice ? (
        <p
          role="status"
          className="mt-3 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
        >
          {notice}
        </p>
      ) : null}
      {confirming ? (
        <ConfirmDialog
          title={enabled ? "Pause all contributions?" : "Reopen contributions?"}
          confirmLabel={enabled ? "Pause contributions" : "Reopen contributions"}
          busy={busy}
          error={error}
          onConfirm={toggle}
          onCancel={() => setConfirming(false)}
        >
          {enabled ? (
            <p>
              This pauses <strong>all new contributions</strong> on every
              campaign immediately: no new contributions can be started
              until you reopen contributions. Campaign pages stay
              visible with a paused notice. Payments already at
              checkout may still complete, and completed payments are
              not affected.
            </p>
          ) : (
            <p>
              People will be able to contribute to active campaigns again
              right away.
            </p>
          )}
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
