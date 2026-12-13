import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { ClaimForm } from "@/components/claim-form";
import { Pagination, parseOffset } from "@/components/pagination";
import { ContributionStatusBadge, SiteShell } from "@/components/ui";
import { formatDate, formatDateTime, formatGhs } from "@/lib/format";
import {
  fetchMyContributions,
  fetchMyStats,
  requireUser,
} from "@/lib/users";

export const metadata: Metadata = {
  title: "My space · Star Legends",
  robots: { index: false },
};

const PAGE_LIMIT = 20;

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800 sm:p-5">
      <dt className="text-sm text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
        {value}
      </dd>
    </div>
  );
}

async function MySpace({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const offset = parseOffset((await searchParams).offset);
  const session = await requireUser("/me");

  if (session.apiDown) {
    return (
      <>
        <h1 className="text-2xl font-semibold tracking-tight">My space</h1>
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          The service is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }

  const { user, token } = session;
  const [stats, contributionsPage] = await Promise.all([
    fetchMyStats(token),
    fetchMyContributions(token, { limit: PAGE_LIMIT, offset }),
  ]);
  const earnedBadges = stats?.badges.filter((badge) => badge.earned) ?? [];

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar
          displayName={user.displayName}
          avatarUrl={user.avatarUrl}
          size="lg"
        />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">
            {user.displayName}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            @{user.username}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
            <Link
              href="/me/profile"
              className="underline underline-offset-4"
            >
              Edit profile
            </Link>
            <Link
              href={`/u/${encodeURIComponent(user.username)}`}
              className="underline underline-offset-4"
            >
              View public profile
            </Link>
          </p>
        </div>
      </div>

      <section aria-labelledby="my-stats" className="mt-10">
        <h2 id="my-stats" className="text-lg font-semibold tracking-tight">
          Your giving
        </h2>
        {stats ? (
          <>
            <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard
                label="Total given"
                value={formatGhs(stats.totalGivenPesewas)}
              />
              <StatCard
                label="Contributions"
                value={String(stats.contributionCount)}
              />
              <StatCard
                label="Causes supported"
                value={String(stats.campaignsSupported)}
              />
              <StatCard
                label="Member since"
                value={
                  stats.memberSince
                    ? formatDate(stats.memberSince)
                    : formatDate(user.createdAt)
                }
              />
            </dl>
            <h3 className="mt-8 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Badges
            </h3>
            {earnedBadges.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {earnedBadges.map((badge) => (
                  <li
                    key={badge.id}
                    className="rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                  >
                    {badge.label}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-base leading-7 text-zinc-600 dark:text-zinc-400">
                No badges yet. Your first contribution earns your first one.
              </p>
            )}
          </>
        ) : (
          <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Your totals could not be loaded right now. Please try again
            shortly.
          </p>
        )}
      </section>

      <section aria-labelledby="my-contributions" className="mt-12">
        <h2
          id="my-contributions"
          className="text-lg font-semibold tracking-tight"
        >
          My contributions
        </h2>
        {contributionsPage === null ? (
          <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Your contributions could not be loaded right now. Please try
            again shortly.
          </p>
        ) : contributionsPage.contributions.length === 0 ? (
          <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {offset > 0 ? (
              <>
                Nothing on this page.{" "}
                <Link href="/me" className="font-medium underline underline-offset-4">
                  Back to your first contributions
                </Link>
                .
              </>
            ) : (
              <>
                You have not contributed yet.{" "}
                <Link href="/" className="font-medium underline underline-offset-4">
                  Find a cause to support
                </Link>
                , or claim a contribution you made as a guest below.
              </>
            )}
          </p>
        ) : (
          <>
            <ul className="mt-4 flex flex-col divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {contributionsPage.contributions.map((contribution) => (
                <li
                  key={contribution.id ?? contribution.reference}
                  className="py-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    {contribution.campaignSlug ? (
                      <Link
                        href={`/c/${encodeURIComponent(contribution.campaignSlug)}`}
                        className="font-medium hover:underline"
                      >
                        {contribution.campaignTitle ?? "Contribution"}
                      </Link>
                    ) : (
                      <p className="font-medium">
                        {contribution.campaignTitle ?? "Contribution"}
                      </p>
                    )}
                    <p className="font-semibold">
                      {formatGhs(contribution.amountPesewas)}
                    </p>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500 dark:text-zinc-400">
                    <ContributionStatusBadge status={contribution.status} />
                    {contribution.anonymous ? <span>Anonymous</span> : null}
                    <span>{formatDateTime(contribution.createdAt)}</span>
                    <span className="font-mono text-xs">
                      Ref {contribution.reference}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <Pagination
              basePath="/me"
              total={contributionsPage.total}
              limit={contributionsPage.limit}
              offset={contributionsPage.offset}
            />
          </>
        )}
      </section>

      <section
        aria-labelledby="claim"
        className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800"
      >
        <h2 id="claim" className="text-lg font-semibold tracking-tight">
          Claim a guest contribution
        </h2>
        <p className="mt-3 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Contributed before you had an account? Enter the reference from
          your receipt and the phone number you paid with, and it will count
          toward your totals and badges.
        </p>
        <div className="mt-5">
          <ClaimForm />
        </div>
      </section>
    </>
  );
}

export default function MySpacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Loading your space…
          </p>
        }
      >
        <MySpace searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
