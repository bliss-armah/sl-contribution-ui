import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Crown } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { EmptyState, Eyebrow } from "@/components/brand";
import { LeaderboardList } from "@/components/leaderboard-list";
import { SiteShell, primaryButtonClassName } from "@/components/ui";
import { formatGhs } from "@/lib/format";
import type { LeaderboardEntry } from "@/lib/types";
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

/** Top-three podium: second, first, third, first raised with a crown. */
function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  const [first, second, third] = entries;
  const places = [
    { entry: second, label: "2nd", height: "order-2 sm:order-none sm:mt-10", ring: "ring-line" },
    { entry: first, label: "1st", height: "order-1 col-span-2 sm:col-span-1 sm:order-none", ring: "ring-cream-fixed/70" },
    { entry: third, label: "3rd", height: "order-3 sm:order-none sm:mt-14", ring: "ring-line-strong" },
  ].filter((place) => place.entry);

  return (
    <ol className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 sm:gap-4">
      {places.map(({ entry, label, height, ring }) => (
        <li
          key={`${entry.rank}-${entry.username ?? entry.displayName}`}
          className={`${height} rounded-[1.75rem] border px-3 py-5 text-center sm:rounded-[2rem] sm:px-5 sm:py-7 shadow-card ${
            entry.rank === 1
              ? "border-ink-fixed bg-ink-fixed text-cream-fixed"
              : "border-line bg-paper text-ink"
          }`}
        >
          <span className="relative inline-block">
            <span className={`inline-block rounded-full ring-4 ${ring}`}>
              <Avatar
                displayName={entry.displayName}
                avatarUrl={entry.avatarUrl}
                size="lg"
              />
            </span>
            {entry.rank === 1 ? (
              <Crown
                aria-hidden="true"
                className="absolute -top-4 left-1/2 h-6 w-6 -translate-x-1/2 text-cream-fixed"
              />
            ) : null}
          </span>
          <p
            className={`mt-4 text-[13px] font-semibold uppercase tracking-[0.14em] ${
              entry.rank === 1 ? "text-cream-fixed" : "text-accent-deep"
            }`}
          >
            {label} place
          </p>
          {entry.username ? (
            <Link
              href={`/u/${encodeURIComponent(entry.username)}`}
              className="mt-1.5 block truncate text-xl font-semibold sm:text-2xl tracking-[-0.02em] hover:underline"
            >
              {entry.displayName}
            </Link>
          ) : (
            <p className="mt-1.5 truncate text-xl font-semibold sm:text-2xl tracking-[-0.02em]">
              {entry.displayName}
            </p>
          )}
          <p
            className={`mt-1 text-lg font-semibold tracking-[-0.02em] sm:text-xl ${
              entry.rank === 1 ? "text-cream-fixed" : "text-accent-deep"
            }`}
          >
            {formatGhs(entry.totalGivenPesewas)}
          </p>
          <p
            className={`mt-1 text-sm ${
              entry.rank === 1 ? "text-cream-fixed/75" : "text-muted"
            }`}
          >
            {entry.contributionCount}{" "}
            {entry.contributionCount === 1 ? "contribution" : "contributions"}
          </p>
        </li>
      ))}
    </ol>
  );
}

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
      <div
        className="mt-6 flex w-full gap-1 self-start sm:mt-8 sm:inline-flex sm:w-auto sm:flex-wrap rounded-full bg-paper p-1.5 shadow-card"
        role="tablist"
        aria-label="Leaderboard period"
      >
        {TABS.map((tab) => {
          const active = tab.period === period;
          return (
            <Link
              key={tab.period}
              href={tab.href}
              role="tab"
              aria-selected={active}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-4 py-2.5 sm:flex-none sm:px-5 text-sm font-semibold transition ${
                active
                  ? "bg-ink text-cream"
                  : "text-ink-soft hover:bg-sand hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-8 sm:mt-10">
        {entries === null ? (
          <EmptyState title="The leaderboard could not be loaded">
            <p>Please try again shortly.</p>
          </EmptyState>
        ) : entries.length === 0 ? (
          <EmptyState
            title={
              period === "month"
                ? "No contributions counted this month yet"
                : "No contributions counted yet"
            }
            action={
              <Link href="/" className={primaryButtonClassName}>
                Find a cause to support
              </Link>
            }
          >
            <p>Be the first name on the board.</p>
          </EmptyState>
        ) : (
          <>
            <Podium entries={entries.slice(0, 3)} />
            {entries.length > 3 ? (
              <div className="mt-8">
                <LeaderboardList entries={entries.slice(3)} />
              </div>
            ) : null}
          </>
        )}
      </div>

      <p className="mt-10 max-w-2xl text-sm leading-6 text-muted">
        Only signed-in contributors who have not hidden themselves appear
        here, and anonymous contributions never count toward the board. You
        can change this any time in{" "}
        <Link href="/me/profile" className="font-semibold text-ink underline underline-offset-4">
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
      <Eyebrow>Star Legends</Eyebrow>
      <h1 className="mt-3 text-[34px] sm:text-[40px] md:text-[64px]">
        Leaderboard
      </h1>
      <p className="mt-3 max-w-xl text-base leading-7 sm:mt-4 sm:text-lg sm:leading-8 text-ink-soft">
        The people giving the most across Star Legends causes. Every cedi
        counts, and every name here earned its place.
      </p>
      <Suspense
        fallback={
          <p className="mt-8 text-base leading-7 text-ink-soft">
            Loading the leaderboard…
          </p>
        }
      >
        <Board searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
