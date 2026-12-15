import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { EmptyState, Eyebrow } from "@/components/brand";
import { ContributeForm } from "@/components/contribute-form";
import { StoryText } from "@/components/story-text";
import {
  PausedBanner,
  ProgressBar,
  SiteShell,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/ui";
import { fetchPublicSettings } from "@/lib/admin";
import { fetchCampaign } from "@/lib/campaigns";
import { getOptionalUser } from "@/lib/users";
import {
  daysLeftLabel,
  excerpt,
  formatGhs,
  relativeTimeLabel,
} from "@/lib/format";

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

function LoginGate({ slug }: { slug: string }) {
  const next = encodeURIComponent(`/c/${slug}`);
  return (
    <div className="text-center">
      <h2 className="font-serif text-[34px] font-normal leading-[1.05] tracking-[-0.01em]">
        Log in to contribute
      </h2>
      <p className="mx-auto mt-3 max-w-xs text-[15px] leading-[1.6] text-ink-soft">
        It takes a few seconds, and your gift stays on your account.
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Link href={`/login?next=${next}`} className={`${primaryButtonClassName} w-full`}>
          Log in
        </Link>
        <Link
          href={`/register?next=${next}`}
          className={`${secondaryButtonClassName} w-full border border-line-strong`}
        >
          Create an account
        </Link>
      </div>
    </div>
  );
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const [result, settings, user] = await Promise.all([
    fetchCampaign(slug),
    fetchPublicSettings(),
    getOptionalUser(),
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
  const timeLeft = daysLeftLabel(campaign.deadline);
  const ended = timeLeft === "Ended";
  const recent = campaign.recentContributors?.slice(0, 5) ?? [];

  return (
    <SiteShell>
      <div className="mx-auto w-full max-w-xl">
        {campaign.category ? <Eyebrow>{campaign.category}</Eyebrow> : null}
        <h1 className="mt-3 text-[36px] font-semibold leading-[1.05] tracking-[-0.02em] md:text-[48px]">
          {campaign.title}
        </h1>
        <StoryText story={campaign.story} />

        <div className="mt-6">
          <ProgressBar
            raisedPesewas={campaign.raisedAmountPesewas}
            targetPesewas={campaign.targetAmountPesewas}
            showLabel={false}
          />
          <p className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-ink-soft">
            <span>
              <span className="mr-1 text-xl font-semibold tracking-[-0.02em] text-ink">
                {formatGhs(campaign.raisedAmountPesewas)}
              </span>
              raised of {formatGhs(campaign.targetAmountPesewas)}
            </span>
            <span>
              {campaign.contributorCount}{" "}
              {campaign.contributorCount === 1 ? "giver" : "givers"} · {timeLeft}
            </span>
          </p>
        </div>

        {paused && user ? (
          <div className="mt-6">
            <PausedBanner />
          </div>
        ) : null}

        <section className="mt-8 rounded-[2rem] bg-paper p-6 shadow-card sm:p-8">
          {ended ? (
            <p className="text-center text-[15px] leading-[1.6] text-ink-soft">
              This contribution has ended. Thank you to everyone who gave.
            </p>
          ) : !user ? (
            <LoginGate slug={campaign.slug} />
          ) : (
            <ContributeForm
              slug={campaign.slug}
              paused={paused}
              paymentsOpen={paymentsOpen}
              contributor={{
                displayName: user.displayName,
                email: user.email,
              }}
            />
          )}
        </section>

        {recent.length > 0 ? (
          <section aria-labelledby="recent-gifts" className="mt-10">
            <h2
              id="recent-gifts"
              className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-deep"
            >
              Recent gifts
            </h2>
            <ul className="mt-3 divide-y divide-line">
              {recent.map((contributor, index) => (
                <li
                  key={`${contributor.createdAt}-${index}`}
                  className="flex items-baseline justify-between gap-4 py-3"
                >
                  <span className="min-w-0 truncate text-[15px] font-medium">
                    {contributor.name}
                    <span className="ml-2 text-sm font-normal text-muted">
                      {relativeTimeLabel(contributor.createdAt)}
                    </span>
                  </span>
                  <span className="shrink-0 text-[15px] font-semibold">
                    {formatGhs(contributor.amountPesewas)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </SiteShell>
  );
}
