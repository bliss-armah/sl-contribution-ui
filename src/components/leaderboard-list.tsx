import Link from "next/link";
import { formatGhs } from "@/lib/format";
import type { LeaderboardEntry } from "@/lib/types";
import { Avatar } from "./avatar";

const MEDAL_STYLES: Record<number, string> = {
  1: "bg-accent text-on-accent ring-2 ring-accent-line",
  2: "bg-sand text-ink-soft ring-2 ring-line",
  3: "bg-accent-bg text-accent-deep ring-2 ring-accent-line",
};

/** Ranked contributor list, shared by the global and campaign boards. */
export function LeaderboardList({
  entries,
}: {
  entries: LeaderboardEntry[];
}) {
  return (
    <ol className="flex flex-col gap-2">
      {entries.map((entry) => (
        <li
          key={`${entry.rank}-${entry.username ?? entry.displayName}`}
          className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 sm:gap-4 sm:px-4 ${
            entry.rank === 1
              ? "border-accent-line bg-accent-bg/60"
              : "border-line bg-paper"
          }`}
        >
          <span
            aria-label={`Rank ${entry.rank}`}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold sm:h-9 sm:w-9 sm:text-base ${
              MEDAL_STYLES[entry.rank] ?? "bg-sand text-muted"
            }`}
          >
            {entry.rank}
          </span>
          <Avatar
            displayName={entry.displayName}
            avatarUrl={entry.avatarUrl}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            {entry.username ? (
              <Link
                href={`/u/${encodeURIComponent(entry.username)}`}
                className="block text-[15px] leading-snug font-semibold text-ink hover:text-accent-deep hover:underline sm:text-base"
              >
                {entry.displayName}
              </Link>
            ) : (
              <p className="text-[15px] leading-snug font-semibold text-ink sm:text-base">
                {entry.displayName}
              </p>
            )}
            <p className="text-sm text-muted">
              {entry.contributionCount}{" "}
              {entry.contributionCount === 1
                ? "contribution"
                : "contributions"}
            </p>
          </div>
          <p className="shrink-0 whitespace-nowrap text-[15px] font-semibold tracking-[-0.02em] text-ink sm:text-lg">
            {formatGhs(entry.totalGivenPesewas)}
          </p>
        </li>
      ))}
    </ol>
  );
}
