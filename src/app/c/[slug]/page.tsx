import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ContributeForm } from "@/components/contribute-form";
import { LeaderboardList } from "@/components/leaderboard-list";
import { ShareLink } from "@/components/share-link";
import {
  PausedBanner,
  ProgressBar,
  SiteShell,
  primaryButtonClassName,
} from "@/components/ui";
import { fetchPublicSettings } from "@/lib/admin";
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
      ...(campaign.photoUrl ? { images: [{ url: campaign.photoUrl }] } : {}),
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

  if (result.state === "not-found") notFound();

  if (result.state === "unavailable") {
    return (
      <SiteShell>
        <h1 className="text-2xl font-semibold tracking-tight">
          This contribution could not be loaded
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
          The service is unavailable right now. Please try again shortly.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block text-sm font-medium underline underline-offset-4"
        >
          Back to all contributions
        </Link>
      </SiteShell>
    );
  }

  const { campaign } = result;
  const ended = daysLeftLabel(campaign.deadline) === "Ended";

  return (
    <SiteShell>
      {paused ? (
        <div className="mb-8">
          <PausedBanner />
        </div>
      ) : null}
      {campaign.photoUrl ? (
        // Photo URLs are admin-supplied and may be any host, so plain
        // img instead of next/image (which needs configured domains).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={campaign.photoUrl}
          alt=""
          className="mb-8 aspect-video w-full rounded-2xl object-cover"
        />
      ) : null}

      <h1 className="text-3xl font-semibold leading-tight tracking-tight">
        {campaign.title}
      </h1>
      {campaign.category ? (
        <p className="mt-3 text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          {campaign.category}
        </p>
      ) : null}

      <div className="mt-8 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800 sm:p-6">
        <p className="text-base text-zinc-600 dark:text-zinc-400">
          <span className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {formatGhs(campaign.raisedAmountPesewas)}
          </span>{" "}
          raised of {formatGhs(campaign.targetAmountPesewas)}
        </p>
        <div className="mt-4">
          <ProgressBar
            raisedPesewas={campaign.raisedAmountPesewas}
            targetPesewas={campaign.targetAmountPesewas}
          />
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-x-4 gap-y-2 text-sm">
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Contributors</dt>
            <dd className="mt-0.5 font-medium">{campaign.contributorCount}</dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Time left</dt>
            <dd className="mt-0.5 font-medium">
              {daysLeftLabel(campaign.deadline)}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Deadline</dt>
            <dd className="mt-0.5 font-medium">
              {formatDate(campaign.deadline)}
            </dd>
          </div>
        </dl>
        {ended ? (
          <button
            type="button"
            disabled
            className={`${primaryButtonClassName} mt-6 w-full sm:w-auto`}
          >
            This contribution has ended
          </button>
        ) : (
          <ContributeForm
            slug={campaign.slug}
            paused={paused}
            contributor={
              user
                ? { displayName: user.displayName, email: user.email }
                : null
            }
          />
        )}
        <p className="mt-4 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
          Contributions are keep-what-you-raise: money raised goes to this
          cause even if the target is not reached, and contributions are not
          automatically refunded if the target is missed. By contributing
          you agree to the{" "}
          <Link href="/terms" className="underline underline-offset-4">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/refund-policy" className="underline underline-offset-4">
            Refund Policy
          </Link>
          .
        </p>
      </div>

      <section aria-labelledby="story" className="mt-10">
        <h2 id="story" className="text-lg font-semibold tracking-tight">
          Story
        </h2>
        {campaign.story
          .split(/\n{2,}/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean)
          .map((paragraph, i) => (
            <p
              key={i}
              className="mt-4 whitespace-pre-line text-base leading-7 text-zinc-700 dark:text-zinc-300"
            >
              {paragraph}
            </p>
          ))}
      </section>

      {topContributors && topContributors.length > 0 ? (
        <section aria-labelledby="top-contributors" className="mt-10">
          <h2
            id="top-contributors"
            className="text-lg font-semibold tracking-tight"
          >
            Top contributors
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            Signed-in contributors ranked by total given to this cause.
            Anonymous contributions are not shown.
          </p>
          <div className="mt-4">
            <LeaderboardList entries={topContributors.slice(0, 10)} />
          </div>
        </section>
      ) : null}

      {campaign.recentContributors &&
      campaign.recentContributors.length > 0 ? (
        <section aria-labelledby="recent-contributors" className="mt-10">
          <h2
            id="recent-contributors"
            className="text-lg font-semibold tracking-tight"
          >
            Recent contributors
          </h2>
          <ul className="mt-4 flex flex-col divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {campaign.recentContributors.map((contributor, i) => (
              <li key={`${contributor.createdAt}-${i}`} className="py-4">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-medium">{contributor.name}</p>
                  <p className="shrink-0 font-semibold">
                    {formatGhs(contributor.amountPesewas)}
                  </p>
                </div>
                {contributor.message ? (
                  <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {contributor.message}
                  </p>
                ) : null}
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {relativeTimeLabel(contributor.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="share" className="mt-10 border-t border-zinc-200 pt-8 dark:border-zinc-800">
        <h2 id="share" className="text-lg font-semibold tracking-tight">
          Share this contribution
        </h2>
        <div className="mt-4">
          <ShareLink slug={campaign.slug} />
        </div>
      </section>
    </SiteShell>
  );
}
