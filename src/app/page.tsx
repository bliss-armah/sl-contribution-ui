import Link from "next/link";
import { Suspense } from "react";
import { PausedBanner, ProgressBar, SiteShell } from "@/components/ui";
import { fetchPublicSettings } from "@/lib/admin";
import { fetchActiveCampaigns } from "@/lib/campaigns";
import { daysLeftLabel, excerpt, formatGhs } from "@/lib/format";

async function ActiveCampaigns() {
  const [result, settings] = await Promise.all([
    fetchActiveCampaigns(),
    fetchPublicSettings(),
  ]);
  const paused = settings?.contributionsEnabled === false;

  if (!result.ok) {
    return (
      <>
        {paused ? (
          <div className="mt-4">
            <PausedBanner />
          </div>
        ) : null}
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Contributions could not be loaded right now. Please check back shortly.
        </p>
      </>
    );
  }

  if (result.campaigns.length === 0) {
    return (
      <>
        {paused ? (
          <div className="mt-4">
            <PausedBanner />
          </div>
        ) : null}
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Active contributions will appear here.
        </p>
      </>
    );
  }

  return (
    <>
      {paused ? (
        <div className="mt-4">
          <PausedBanner />
        </div>
      ) : null}
      <ul className="mt-6 flex flex-col gap-5">
      {result.campaigns.map((campaign) => (
        <li
          key={campaign.id}
          className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800 sm:p-6"
        >
          {campaign.photoUrl ? (
            // Photo URLs are admin-supplied and may be any host, so plain
            // img instead of next/image (which needs configured domains).
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={campaign.photoUrl}
              alt=""
              className="mb-5 aspect-video w-full rounded-xl object-cover"
            />
          ) : null}
          <h3 className="text-lg font-semibold tracking-tight">
            <Link href={`/c/${campaign.slug}`} className="hover:underline">
              {campaign.title}
            </Link>
          </h3>
          <p className="mt-2 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {excerpt(campaign.story)}
          </p>
          <div className="mt-5">
            <ProgressBar
              raisedPesewas={campaign.raisedAmountPesewas}
              targetPesewas={campaign.targetAmountPesewas}
            />
          </div>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="font-semibold text-zinc-900 dark:text-zinc-50">
              {formatGhs(campaign.raisedAmountPesewas)}
            </span>{" "}
            raised of {formatGhs(campaign.targetAmountPesewas)} ·{" "}
            {daysLeftLabel(campaign.deadline)}
          </p>
          <Link
            href={`/c/${campaign.slug}`}
            className="mt-4 inline-block text-sm font-medium underline underline-offset-4"
          >
            View contribution
          </Link>
        </li>
      ))}
      </ul>
    </>
  );
}

export default function Home() {
  return (
    <SiteShell>
      <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        Star Legends Contributions
      </h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg sm:leading-8">
        Support a cause by contributing any amount toward its goal, paid
        securely by mobile money or card. No account needed; create one
        to track your giving and climb the leaderboard.
      </p>

      <section
        aria-labelledby="active-contributions"
        className="mt-14 border-t border-zinc-200 pt-8 dark:border-zinc-800"
      >
        <h2
          id="active-contributions"
          className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
        >
          Active contributions
        </h2>
        <Suspense
          fallback={
            <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
              Loading contributions…
            </p>
          }
        >
          <ActiveCampaigns />
        </Suspense>
      </section>
    </SiteShell>
  );
}
