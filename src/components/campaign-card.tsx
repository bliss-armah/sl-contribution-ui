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
export function CampaignCard({ campaign }: { campaign: Campaign }) {
  return (
    <article className="group flex h-full flex-col rounded-[1.5rem] bg-paper p-4 shadow-card sm:rounded-[2rem] sm:p-5">
      <Link
        href={`/c/${campaign.slug}`}
        className="relative block overflow-hidden rounded-[1rem] sm:rounded-[1.5rem]"
        tabIndex={-1}
        aria-hidden="true"
      >
        <CampaignCover photoUrl={campaign.photoUrl} />
        {campaign.category ? (
          <span className="absolute left-2 top-2 rounded-full bg-cream-fixed/95 px-2 py-0.5 text-[10px] sm:left-4 sm:top-4 sm:px-3 sm:py-1 sm:text-xs font-semibold uppercase tracking-wide text-ink-fixed">
            {campaign.category}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col px-0.5 pb-1 pt-4 sm:px-1 sm:pb-1 sm:pt-5">
        <h3 className="text-[17px] font-semibold leading-snug sm:text-[20px] tracking-[-0.01em]">
          <Link href={`/c/${campaign.slug}`} className="hover:text-accent-deep">
            {campaign.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-3 text-[14px] leading-[1.5] sm:mt-1.5 sm:line-clamp-3 sm:text-[15px] sm:leading-[1.55] text-ink-soft">
          {excerpt(campaign.story, 180)}
        </p>
        <div className="mt-4 sm:mt-5">
          <ProgressBar
            raisedPesewas={campaign.raisedAmountPesewas}
            targetPesewas={campaign.targetAmountPesewas}
            showLabel={false}
          />
        </div>
        <p className="mt-2.5 text-[13px] text-muted sm:mt-3 sm:text-sm">
          <span className="mr-1.5 text-[17px] font-semibold sm:mr-1.5 sm:text-[20px] tracking-[-0.02em] text-ink">
            {formatGhs(campaign.raisedAmountPesewas)}
          </span>{" "}
          raised of {formatGhs(campaign.targetAmountPesewas)}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[13px] sm:mt-2.5 sm:gap-x-4 sm:text-sm font-medium text-ink-soft">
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
          className="mt-5 inline-flex h-10 items-center gap-1.5 self-start rounded-full bg-accent px-5 text-sm sm:mt-6 sm:h-11 sm:gap-2 sm:px-6 sm:text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
        >
          Contribute
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}
