import type { ReactNode } from "react";
import { PauseCircle } from "lucide-react";
import { progressPercent } from "@/lib/format";
import type { CampaignStatus } from "@/lib/types";

/**
 * Page container. The header (with nav + auth state) and footer live in
 * the root layout so every page shares them; this is just the main
 * column. Kept free of server-only imports because client components
 * import the class names below from this file.
 */
export function SiteShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={`mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-10 sm:px-8 sm:py-14 ${className}`}
    >
      {children}
    </main>
  );
}

export const cardClassName =
  "rounded-3xl border border-line bg-paper shadow-card";

export function ProgressBar({
  raisedPesewas,
  targetPesewas,
  showLabel = true,
}: {
  raisedPesewas: number;
  targetPesewas: number;
  showLabel?: boolean;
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
        className="h-2.5 w-full overflow-hidden rounded-full bg-sand"
      >
        <div
          className="progress-fill h-full rounded-full bg-gold"
          style={{
            width: `${barWidth}%`,
            minWidth: barWidth > 0 ? "0.75rem" : undefined,
          }}
        />
      </div>
      {showLabel ? (
        <p className="mt-2 text-sm font-medium text-gold-deep">
          {percent}% of target
        </p>
      ) : null}
    </div>
  );
}

const badgeBase =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize";

const STATUS_STYLES: Record<CampaignStatus, string> = {
  draft: "bg-sand text-ink-soft",
  active: "bg-green-bg text-green",
  paused: "bg-gold-bg text-gold-deep",
  closed: "bg-sand text-muted",
};

export function StatusBadge({ status }: { status: CampaignStatus }) {
  return (
    <span className={`${badgeBase} ${STATUS_STYLES[status]}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

const CONTRIBUTION_STATUS_STYLES: Record<string, string> = {
  success: "bg-green-bg text-green",
  pending: "bg-gold-bg text-gold-deep",
  initiated: "bg-gold-bg text-gold-deep",
  failed: "bg-red-bg text-red",
  abandoned: "bg-sand text-muted",
  refunded: "bg-sand text-ink-soft",
};

export function ContributionStatusBadge({ status }: { status: string }) {
  const style =
    CONTRIBUTION_STATUS_STYLES[status.toLowerCase()] ?? "bg-sand text-ink-soft";
  return <span className={`${badgeBase} ${style}`}>{status}</span>;
}

export const inputClassName =
  "min-h-12 w-full rounded-xl border border-line-strong bg-paper px-4 py-3 text-base text-ink shadow-[inset_0_1px_2px_rgb(20_33_61/0.04)] outline-none transition placeholder:text-faint focus:border-gold focus:ring-4 focus:ring-gold-bg";

export const labelClassName = "block text-sm font-semibold text-ink";

export const primaryButtonClassName =
  "grad-bg inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-bold text-ink-fixed shadow-[0_8px_40px_rgba(227,181,5,0.35)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50";

export const inkButtonClassName =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-base font-bold text-cream shadow-card transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line-strong bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-gold hover:bg-gold-bg disabled:cursor-not-allowed disabled:opacity-50";

export function PausedBanner() {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-gold-line bg-gold-bg px-5 py-4 text-sm leading-6 text-ink"
    >
      <PauseCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" />
      <p>
        <span className="font-bold">Contributions are temporarily paused.</span>{" "}
        New contributions cannot be made right now. Please check back soon.
      </p>
    </div>
  );
}

const REFUND_STATUS_STYLES: Record<string, string> = {
  pending: "bg-gold-bg text-gold-deep",
  processing: "bg-gold-bg text-gold-deep",
  processed: "bg-green-bg text-green",
  rejected: "bg-red-bg text-red",
  failed: "bg-red-bg text-red",
};

export function RefundStatusBadge({ status }: { status: string }) {
  const style =
    REFUND_STATUS_STYLES[status.toLowerCase()] ?? "bg-sand text-ink-soft";
  return <span className={`${badgeBase} ${style}`}>{status}</span>;
}
