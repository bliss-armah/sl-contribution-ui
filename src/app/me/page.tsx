import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StarMark } from "@/components/brand";
import { ClaimForm } from "@/components/claim-form";
import { Pagination, parseOffset } from "@/components/pagination";
import { ContributionStatusBadge, SiteShell } from "@/components/ui";
import { formatDateTime, formatGhs } from "@/lib/format";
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

function StatCard({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`rounded-[2rem] bg-paper p-5 shadow-card sm:p-6 ${className}`}>
      <dt className="text-[13px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-accent-deep">{label}</dt>
      <dd className="mt-2 break-words text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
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
        <p className="mt-4 text-base leading-7 text-ink-soft">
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
  const firstName = user.displayName.trim().split(/\s+/)[0] || user.displayName;
  const earnedBadges = stats?.badges.filter((badge) => badge.earned) ?? [];

  return (
    <>
      <h1 className="break-words text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[40px]">
        Hello, {firstName}
      </h1>

      <section aria-labelledby="my-stats" className="mt-8">
        <h2 id="my-stats" className="text-2xl font-semibold tracking-tight">
          Your giving
        </h2>
        {stats ? (
          <>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <StatCard
                label="Total given"
                value={formatGhs(stats.totalGivenPesewas)}
                className="col-span-2 sm:col-span-1"
              />
              <StatCard
                label="Contributions"
                value={String(stats.contributionCount)}
              />
              <StatCard
                label="Causes supported"
                value={String(stats.campaignsSupported)}
              />
            </dl>
            <h3 className="mt-10 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-deep">
              Badges
            </h3>
            {earnedBadges.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {earnedBadges.map((badge) => (
                  <li
                    key={badge.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-accent-line bg-accent-bg px-3.5 py-1.5 text-sm font-semibold text-accent-deep"
                  >
                    <StarMark className="h-3.5 w-3.5 text-accent-deep" />
                    {badge.label}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-base leading-7 text-ink-soft">
                No badges yet. Your first contribution earns your first one.
              </p>
            )}
          </>
        ) : (
          <p className="mt-4 text-base leading-7 text-ink-soft">
            Your totals could not be loaded right now. Please try again
            shortly.
          </p>
        )}
      </section>

      <section aria-labelledby="my-contributions" className="mt-12">
        <h2
          id="my-contributions"
          className="text-2xl font-semibold tracking-tight"
        >
          My contributions
        </h2>
        {contributionsPage === null ? (
          <p className="mt-4 text-base leading-7 text-ink-soft">
            Your contributions could not be loaded right now. Please try
            again shortly.
          </p>
        ) : contributionsPage.contributions.length === 0 ? (
          <p className="mt-4 text-base leading-7 text-ink-soft">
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
            <ul className="mt-6 flex flex-col gap-3">
              {contributionsPage.contributions.map((contribution) => (
                <li
                  key={contribution.id ?? contribution.reference}
                  className="rounded-2xl bg-paper px-5 py-4 shadow-card"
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
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                    <ContributionStatusBadge status={contribution.status} />
                    {contribution.anonymous ? <span>Anonymous</span> : null}
                    <span>{formatDateTime(contribution.createdAt)}</span>
                    <span className="font-mono text-[13px]">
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
        className="mt-14 rounded-[2rem] bg-paper p-6 shadow-card sm:p-8"
      >
        <h2 id="claim" className="text-2xl font-semibold tracking-tight">
          Claim a guest contribution
        </h2>
        <p className="mt-3 max-w-xl text-base leading-7 text-ink-soft">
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
          <p className="text-base leading-7 text-ink-soft">
            Loading your space…
          </p>
        }
      >
        <MySpace searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
