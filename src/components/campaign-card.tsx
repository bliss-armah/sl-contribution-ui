import Link from "next/link";
import { ArrowRight, CalendarClock, Users } from "lucide-react";
import { daysLeftLabel, excerpt, formatGhs } from "@/lib/format";
import type { Campaign } from "@/lib/types";
import { CampaignCover } from "./brand";
import { ProgressBar } from "./ui";

/**
 * Public campaign card, shared by the homepage grid. Mobbin feature
 * card: grey #F4F4F4 panel, inset rounded cover, quiet type.
 */
export function CampaignCard({
  campaign,
  signedIn = true,
}: {
  campaign: Campaign;
  signedIn?: boolean;
}) {
  return (
    <article className="group flex h-full flex-col rounded-[2rem] bg-paper p-5 shadow-card">
      <Link
        href={`/c/${campaign.slug}`}
        className="relative block overflow-hidden rounded-[1.5rem]"
        tabIndex={-1}
        aria-hidden="true"
      >
        <CampaignCover photoUrl={campaign.photoUrl} />
        {campaign.category ? (
          <span className="absolute left-4 top-4 rounded-full bg-cream-fixed/95 px-3 py-1 text-[13px] font-semibold uppercase tracking-wide text-ink-fixed">
            {campaign.category}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-5">
        <h3 className="text-[20px] font-semibold leading-snug tracking-[-0.01em]">
          <Link href={`/c/${campaign.slug}`} className="hover:text-accent-deep">
            {campaign.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-3 text-[15px] leading-[1.55] text-ink-soft">
          {excerpt(campaign.story, 180)}
        </p>
        <div className="mt-5">
          <ProgressBar
            raisedPesewas={campaign.raisedAmountPesewas}
            targetPesewas={campaign.targetAmountPesewas}
            showLabel={false}
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          <span className="mr-1.5 text-[20px] font-semibold tracking-[-0.02em] text-ink">
            {formatGhs(campaign.raisedAmountPesewas)}
          </span>{" "}
          raised of {formatGhs(campaign.targetAmountPesewas)}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Users aria-hidden="true" className="h-4 w-4 text-accent-deep" />
            {campaign.contributorCount}{" "}
            {campaign.contributorCount === 1 ? "contributor" : "contributors"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock aria-hidden="true" className="h-4 w-4 text-accent-deep" />
            {daysLeftLabel(campaign.deadline)}
          </span>
        </div>
        <Link
          href={`/c/${campaign.slug}`}
          className="mt-6 inline-flex h-11 items-center gap-2 self-start rounded-full bg-accent px-6 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
        >
          {signedIn ? "Contribute" : "Log in to contribute"}
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}
