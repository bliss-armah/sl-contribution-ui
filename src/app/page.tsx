import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Trophy } from "lucide-react";
import { CampaignCard } from "@/components/campaign-card";
import { EmptyState, Eyebrow } from "@/components/brand";
import { LeaderboardList } from "@/components/leaderboard-list";
import { Reveal } from "@/components/motion";
import { PausedBanner, primaryButtonClassName } from "@/components/ui";
import { fetchPublicSettings } from "@/lib/admin";
import { fetchActiveCampaigns } from "@/lib/campaigns";
import { formatGhs } from "@/lib/format";
import { fetchGlobalLeaderboard } from "@/lib/users";

async function ActiveCampaigns() {
  const [result, settings] = await Promise.all([
    fetchActiveCampaigns(),
    fetchPublicSettings(),
  ]);
  const paused = settings?.contributionsEnabled === false;

  return (
    <>
      {paused ? (
        <div className="mb-6">
          <PausedBanner />
        </div>
      ) : null}
      {!result.ok ? (
        <EmptyState title="Causes could not be loaded">
          <p>Please check back shortly. Nothing is wrong with your connection.</p>
        </EmptyState>
      ) : result.campaigns.length === 0 ? (
        <EmptyState
          title="No active contributions yet"
          action={
            <Link href="/leaderboard" className={primaryButtonClassName}>
              See the leaderboard
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          }
        >
          <p>
            The next contribution for members is being prepared. When it
            opens, it will appear here.
          </p>
        </EmptyState>
      ) : (
        <>
          <p className="mb-8 text-[15px] text-ink-soft">
            <span className="mr-1.5 text-xl font-semibold tracking-[-0.02em] text-ink">
              {formatGhs(
                result.campaigns.reduce(
                  (sum, campaign) => sum + campaign.raisedAmountPesewas,
                  0,
                ),
              )}
            </span>{" "}
            raised so far across {result.campaigns.length}{" "}
            {result.campaigns.length === 1 ? "active contribution" : "active contributions"}.
          </p>
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {result.campaigns.map((campaign, i) => (
              <li key={campaign.id}>
                <Reveal delay={i * 0.08} className="h-full">
                  <CampaignCard campaign={campaign} />
                </Reveal>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

async function LeaderboardTeaser() {
  const entries = await fetchGlobalLeaderboard("all");
  if (!entries || entries.length === 0) return null;
  return (
    <section
      aria-labelledby="leaderboard-teaser"
      className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8"
    >
      <Reveal>
        <div className="rounded-[2rem] bg-paper px-5 py-10 shadow-card sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-deep">
                <Trophy aria-hidden="true" className="h-4 w-4" />
                Member leaderboard
              </p>
              <h2
                id="leaderboard-teaser"
                className="mt-3 text-[32px] md:text-[44px]"
              >
                Members leading the way
              </h2>
            </div>
            <Link
              href="/leaderboard"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-cream px-6 text-sm font-semibold text-ink transition-colors hover:bg-sand"
            >
              Full leaderboard
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 rounded-[1.5rem] bg-cream p-2.5 sm:p-6">
            <LeaderboardList entries={entries.slice(0, 5)} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      <section
        aria-labelledby="active-contributions"
        className="mx-auto w-full max-w-6xl px-5 pb-16 pt-10 sm:px-8 md:pt-14"
      >
        <Reveal>
          <div className="flex flex-col">
            <Eyebrow>Open for members</Eyebrow>
            <h1
              id="active-contributions"
              className="mt-3 text-[32px] md:text-[44px]"
            >
              Active contributions
            </h1>
          </div>
        </Reveal>
        <div className="mt-8">
          <Suspense
            fallback={
              <p className="text-[15px] leading-7 text-ink-soft">
                Loading contributions…
              </p>
            }
          >
            <ActiveCampaigns />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={null}>
        <LeaderboardTeaser />
      </Suspense>
    </main>
  );
}
