import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, CalendarClock, ShieldCheck, Users } from "lucide-react";
import { CampaignCover, EmptyState, Eyebrow } from "@/components/brand";
import { ContributeForm } from "@/components/contribute-form";
import { LeaderboardList } from "@/components/leaderboard-list";
import { MobileContributeBar } from "@/components/mobile-contribute-bar";
import { Reveal } from "@/components/motion";
import { ShareLink } from "@/components/share-link";
import {
  PausedBanner,
  ProgressBar,
  SiteShell,
  cardClassName,
  primaryButtonClassName,
} from "@/components/ui";
import { fetchPublicSettings } from "@/lib/admin";
import { avatarSrc } from "@/lib/api";
import { fetchCampaign } from "@/lib/campaigns";
import { fetchCampaignLeaderboard, getOptionalUser } from "@/lib/users";
import {
  daysLeftLabel,
  excerpt,
  formatDate,
  formatGhs,
  relativeTimeLabel,
} from "@/lib/format";

// Blocking route: the campaign is fetched per request so missing or
// non-active slugs return a real 404 instead of a streamed shell.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchCampaign(slug);
  if (result.state !== "found") {
    return { title: "Contribution not found · Star Legends" };
  }
  const { campaign } = result;
  const description = excerpt(campaign.story, 200);
  return {
    title: `${campaign.title} · Star Legends Contributions`,
    description,
    openGraph: {
      title: campaign.title,
      description,
      type: "website",
      ...(campaign.photoUrl ? { images: [{ url: avatarSrc(campaign.photoUrl) ?? campaign.photoUrl }] } : {}),
    },
  };
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // Wait for the request before fetching so a missing slug can return a
  // real 404 status instead of a prerendered shell with 200.
  await connection();
  const { slug } = await params;
  const [result, settings, user, topContributors] = await Promise.all([
    fetchCampaign(slug),
    fetchPublicSettings(),
    getOptionalUser(),
    fetchCampaignLeaderboard(slug),
  ]);
  const paused = settings?.contributionsEnabled === false;
  const paymentsOpen = settings?.paymentsConfigured !== false;

  if (result.state === "not-found") notFound();

  if (result.state === "unavailable") {
    return (
      <SiteShell>
        <EmptyState
          title="This contribution could not be loaded"
          action={
            <Link href="/" className={primaryButtonClassName}>
              Back to all contributions
            </Link>
          }
        >
          <p>The service is unavailable right now. Please try again shortly.</p>
        </EmptyState>
      </SiteShell>
    );
  }

  const { campaign } = result;
  const ended = daysLeftLabel(campaign.deadline) === "Ended";

  return (
    <SiteShell>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 self-start rounded-full px-2 text-sm font-semibold text-ink-soft hover:text-accent-deep"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        All contributions
      </Link>

      {paused ? (
        <div className="mt-4">
          <PausedBanner />
        </div>
      ) : null}

      <div className="mt-6 flex flex-col items-stretch lg:grid lg:grid-cols-[1.55fr_1fr] lg:items-start lg:gap-10">
        {/* Editorial column */}
        <div className="contents lg:block lg:min-w-0">
          <div className="relative order-1 overflow-hidden rounded-[2rem] border border-line shadow-card">
            <CampaignCover
              photoUrl={campaign.photoUrl}
             
              className="aspect-[16/9]"
              starClassName="h-24 w-24"
            />
            {campaign.category ? (
              <span className="absolute left-5 top-5 rounded-full bg-cream-fixed/95 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-ink-fixed">
                {campaign.category}
              </span>
            ) : null}
          </div>

          <h1 className="order-2 mt-6 text-[34px] leading-[1.08] sm:mt-8 sm:text-[40px] sm:leading-[1.05] md:text-[56px]">
            {campaign.title}
          </h1>

          <Reveal className="order-3 mt-8 sm:mt-10">
          <section aria-labelledby="story">
            <Eyebrow>The story</Eyebrow>
            <h2 id="story" className="sr-only">
              Story
            </h2>
            {campaign.story
              .split(/\n{2,}/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)
              .map((paragraph, i) => (
                <p
                  key={i}
                  className={`whitespace-pre-line leading-8 text-ink-soft ${
                    i === 0
                      ? "mt-4 text-base leading-8 text-ink sm:text-lg sm:leading-9"
                      : "mt-5 text-base"
                  }`}
                >
                  {paragraph}
                </p>
              ))}
          </section>
          </Reveal>

          {campaign.recentContributors &&
          campaign.recentContributors.length > 0 ? (
            <section aria-labelledby="recent-contributors" className="order-5 mt-10 sm:mt-12">
              <Eyebrow>Latest gifts</Eyebrow>
              <h2
                id="recent-contributors"
                className="mt-2.5 text-2xl font-semibold tracking-tight sm:mt-3 sm:text-3xl"
              >
                Recent contributors
              </h2>
              <ul className="mt-5 flex flex-col gap-2.5 sm:mt-6 sm:gap-3">
                {campaign.recentContributors.map((contributor, i) => (
                  <li
                    key={`${contributor.createdAt}-${i}`}
                    className="rounded-2xl bg-paper px-4 py-3.5 shadow-card sm:px-5 sm:py-4"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="font-semibold text-ink">
                        {contributor.name}
                      </p>
                      <p className="shrink-0 text-base font-semibold sm:text-lg tracking-[-0.02em] text-accent-deep">
                        {formatGhs(contributor.amountPesewas)}
                      </p>
                    </div>
                    {contributor.message ? (
                      <p className="mt-1.5 text-base italic leading-7 text-ink-soft">
                        “{contributor.message}”
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-sm text-muted">
                      {relativeTimeLabel(contributor.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {topContributors && topContributors.length > 0 ? (
            <section aria-labelledby="top-contributors" className="order-6 mt-10 sm:mt-12">
              <Eyebrow>Leading the way</Eyebrow>
              <h2
                id="top-contributors"
                className="mt-2.5 text-2xl font-semibold tracking-tight sm:mt-3 sm:text-3xl"
              >
                Top contributors
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Signed-in contributors ranked by total given to this cause.
                Anonymous contributions are not shown.
              </p>
              <div className="mt-5">
                <LeaderboardList entries={topContributors.slice(0, 10)} />
              </div>
            </section>
          ) : null}

          <section
            aria-labelledby="share"
            className="order-7 mt-10 rounded-[1.75rem] bg-ink-fixed px-5 py-6 sm:mt-12 sm:rounded-[2rem] sm:px-6 sm:py-8 text-cream-fixed sm:px-8"
          >
            <h2 id="share" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Share this contribution
            </h2>
            <p className="mt-2 max-w-lg text-base leading-7 text-cream-fixed/80">
              Most causes reach their target because somebody shared the
              link. Send it to your people.
            </p>
            <div className="mt-5 [&_code]:border-cream-fixed/25 [&_code]:bg-cream-fixed/10 [&_code]:text-cream-fixed">
              <ShareLink slug={campaign.slug} title={campaign.title} />
            </div>
          </section>
        </div>

        {/* Sticky contribute card */}
        <aside
          id="contribute"
          className={`${cardClassName} order-4 mt-7 scroll-mt-20 p-5 sm:mt-8 sm:p-7 lg:sticky lg:top-24 lg:mt-0`}
        >
          <p className="text-base text-muted">
            <span className="text-[32px] font-semibold sm:text-4xl tracking-[-0.02em] text-ink">
              {formatGhs(campaign.raisedAmountPesewas)}
            </span>
            <span className="mt-1 block">
              raised of {formatGhs(campaign.targetAmountPesewas)} target
            </span>
          </p>
          <div className="mt-4">
            <ProgressBar
              raisedPesewas={campaign.raisedAmountPesewas}
              targetPesewas={campaign.targetAmountPesewas}
            />
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-line py-3.5 text-[13px] sm:mt-5 sm:gap-3 sm:py-4 sm:text-sm">
            <div>
              <dt className="flex items-center gap-1 font-medium text-muted">
                <Users aria-hidden="true" className="h-4 w-4 text-accent-deep" />
                Givers
              </dt>
              <dd className="mt-1 text-lg font-semibold sm:text-xl tracking-[-0.02em] text-ink">
                {campaign.contributorCount}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 font-medium text-muted">
                <CalendarClock
                  aria-hidden="true"
                  className="h-4 w-4 text-accent-deep"
                />
                Time left
              </dt>
              <dd className="mt-1 text-lg font-semibold sm:text-xl tracking-[-0.02em] text-ink">
                {daysLeftLabel(campaign.deadline)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted">Deadline</dt>
              <dd className="mt-1 text-sm font-semibold leading-6 sm:text-base sm:leading-7 text-ink">
                {formatDate(campaign.deadline)}
              </dd>
            </div>
          </dl>
          {ended ? (
            <button
              type="button"
              disabled
              className={`${primaryButtonClassName} mt-6 w-full`}
            >
              This contribution has ended
            </button>
          ) : (
            <ContributeForm
              slug={campaign.slug}
              paused={paused}
              paymentsOpen={paymentsOpen}
              contributor={
                user
                  ? { displayName: user.displayName, email: user.email }
                  : null
              }
            />
          )}
          <p className="mt-5 flex items-start gap-2 rounded-2xl bg-green-bg px-4 py-3 text-sm leading-6 text-ink">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-green"
            />
            <span>
              Keep-what-you-raise: money raised goes to this cause even if
              the target is not reached, and contributions are not
              automatically refunded if the target is missed. By
              contributing you agree to the{" "}
              <Link href="/terms" className="font-semibold underline underline-offset-4">
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/refund-policy"
                className="font-semibold underline underline-offset-4"
              >
                Refund Policy
              </Link>
              .
            </span>
          </p>
        </aside>
      </div>
      {ended || paused || !paymentsOpen ? null : (
        <MobileContributeBar targetId="contribute" label="Contribute to this cause" />
      )}
    </SiteShell>
  );
}
