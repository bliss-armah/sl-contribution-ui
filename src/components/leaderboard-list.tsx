import Link from "next/link";
import { formatGhs } from "@/lib/format";
import type { LeaderboardEntry } from "@/lib/types";
import { Avatar } from "./avatar";

/** Ranked contributor list, shared by the global and campaign boards. */
export function LeaderboardList({
  entries,
}: {
  entries: LeaderboardEntry[];
}) {
  return (
    <ol className="flex flex-col divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {entries.map((entry) => (
        <li
          key={`${entry.rank}-${entry.username ?? entry.displayName}`}
          className="flex items-center gap-3 py-3.5 sm:gap-4"
        >
          <span className="w-8 shrink-0 text-center text-sm font-semibold text-zinc-500 dark:text-zinc-400">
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
                className="block truncate font-medium hover:underline"
              >
                {entry.displayName}
              </Link>
            ) : (
              <p className="truncate font-medium">{entry.displayName}</p>
            )}
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {entry.contributionCount}{" "}
              {entry.contributionCount === 1
                ? "contribution"
                : "contributions"}
            </p>
          </div>
          <p className="shrink-0 font-semibold">
            {formatGhs(entry.totalGivenPesewas)}
          </p>
        </li>
      ))}
    </ol>
  );
}
