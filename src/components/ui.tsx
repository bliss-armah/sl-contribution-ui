import Link from "next/link";
import type { ReactNode } from "react";
import { progressPercent } from "@/lib/format";
import type { CampaignStatus } from "@/lib/types";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-3xl items-center px-5 py-4 sm:px-6">
          <Link href="/" className="text-base font-semibold tracking-tight">
            Star Legends
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-10 sm:px-6 sm:py-14">
        {children}
      </main>
      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-5 text-sm text-zinc-500 dark:text-zinc-400 sm:px-6">
          <span>Star Legends</span>
          <Link href="/terms" className="underline-offset-4 hover:underline">
            Terms
          </Link>
          <Link href="/privacy" className="underline-offset-4 hover:underline">
            Privacy
          </Link>
          <Link
            href="/refund-policy"
            className="underline-offset-4 hover:underline"
          >
            Refund Policy
          </Link>
        </div>
      </footer>
    </div>
  );
}

export function ProgressBar({
  raisedPesewas,
  targetPesewas,
}: {
  raisedPesewas: number;
  targetPesewas: number;
}) {
  const percent = progressPercent(raisedPesewas, targetPesewas);
  const barWidth = Math.min(100, Math.max(0, percent));
  return (
    <div>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${percent}% of target raised`}
        className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        <div
          className="h-full rounded-full bg-zinc-900 dark:bg-zinc-50"
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        {percent}% of target
      </p>
    </div>
  );
}

const STATUS_STYLES: Record<CampaignStatus, string> = {
  draft:
    "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  active:
    "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  paused:
    "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  closed:
    "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
};

export function StatusBadge({ status }: { status: CampaignStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

const CONTRIBUTION_STATUS_STYLES: Record<string, string> = {
  success:
    "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  pending:
    "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  initiated:
    "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  failed: "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300",
  abandoned:
    "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
  refunded:
    "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export function ContributionStatusBadge({ status }: { status: string }) {
  const style =
    CONTRIBUTION_STATUS_STYLES[status.toLowerCase()] ??
    "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}
    >
      {status}
    </span>
  );
}

export const inputClassName =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-base text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-50";

export const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";

export const primaryButtonClassName =
  "inline-flex items-center justify-center rounded-lg bg-zinc-900 px-5 py-2.5 text-base font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900";

export const secondaryButtonClassName =
  "inline-flex items-center justify-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 dark:border-zinc-700 dark:text-zinc-50";

export function PausedBanner() {
  return (
    <div
      role="alert"
      className="rounded-lg bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
    >
      <span className="font-semibold">
        Contributions are temporarily paused.
      </span>{" "}
      New contributions cannot be made right now. Please check back soon.
    </div>
  );
}

const REFUND_STATUS_STYLES: Record<string, string> = {
  pending:
    "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  processing:
    "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  processed:
    "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  rejected: "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300",
  failed: "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300",
};

export function RefundStatusBadge({ status }: { status: string }) {
  const style =
    REFUND_STATUS_STYLES[status.toLowerCase()] ??
    "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}
    >
      {status}
    </span>
  );
}
