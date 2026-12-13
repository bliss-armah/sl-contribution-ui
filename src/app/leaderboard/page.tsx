import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LeaderboardList } from "@/components/leaderboard-list";
import { SiteShell } from "@/components/ui";
import {
  fetchGlobalLeaderboard,
  type LeaderboardPeriod,
} from "@/lib/users";

export const metadata: Metadata = {
  title: "Leaderboard · Star Legends",
  description:
    "The contributors giving the most across Star Legends causes.",
};

const TABS: Array<{ period: LeaderboardPeriod; label: string; href: string }> =
  [
    { period: "all", label: "All time", href: "/leaderboard" },
    { period: "month", label: "This month", href: "/leaderboard?period=month" },
  ];

async function Board({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const period: LeaderboardPeriod =
    (await searchParams).period === "month" ? "month" : "all";
  const entries = await fetchGlobalLeaderboard(period);

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Leaderboard period">
        {TABS.map((tab) => {
          const active = tab.period === period;
          return (
            <Link
              key={tab.period}
              href={tab.href}
              role="tab"
              aria-selected={active}
              aria-current={active ? "page" : undefined}
              className={`inline-block rounded-lg border px-3.5 py-2 text-sm font-medium ${
                active
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                  : "border-zinc-300 text-zinc-900 dark:border-zinc-700 dark:text-zinc-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-6">
        {entries === null ? (
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            The leaderboard could not be loaded right now. Please try again
            shortly.
          </p>
        ) : entries.length === 0 ? (
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {period === "month"
              ? "No contributions counted this month yet. Be the first on the board."
              : "No contributions counted yet. Be the first on the board."}{" "}
            <Link href="/" className="font-medium underline underline-offset-4">
              Find a cause to support
            </Link>
            .
          </p>
        ) : (
          <LeaderboardList entries={entries} />
        )}
      </div>

      <p className="mt-6 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
        Only signed-in contributors who have not hidden themselves appear
        here, and anonymous contributions never count toward the board. You
        can change this any time in{" "}
        <Link href="/me/profile" className="underline underline-offset-4">
          your profile
        </Link>
        .
      </p>
    </>
  );
}

export default function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SiteShell>
      <h1 className="text-3xl font-semibold leading-tight tracking-tight">
        Leaderboard
      </h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
        The people giving the most across Star Legends causes.
      </p>
      <Suspense
        fallback={
          <p className="mt-6 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Loading the leaderboard…
          </p>
        }
      >
        <Board searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
