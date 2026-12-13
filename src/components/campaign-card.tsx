import Link from "next/link";
import { ArrowRight, CalendarClock, Users } from "lucide-react";
import { daysLeftLabel, excerpt, formatGhs } from "@/lib/format";
import type { Campaign } from "@/lib/types";
import { CampaignCover } from "./brand";
import { ProgressBar } from "./ui";

/** Public campaign card, shared by the homepage grid. */
export function CampaignCard({ campaign }: { campaign: Campaign }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
      <Link href={`/c/${campaign.slug}`} className="relative block" tabIndex={-1} aria-hidden="true">
        <CampaignCover photoUrl={campaign.photoUrl} category={campaign.category} />
        {campaign.category ? (
          <span className="absolute left-4 top-4 rounded-full bg-cream-fixed/95 px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink-fixed">
            {campaign.category}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-2xl font-extrabold leading-snug tracking-[-0.03em]">
          <Link href={`/c/${campaign.slug}`} className="hover:text-gold-deep">
            {campaign.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-base leading-7 text-ink-soft">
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
          <span className="text-xl font-extrabold tracking-[-0.02em] text-ink">
            {formatGhs(campaign.raisedAmountPesewas)}
          </span>{" "}
          raised of {formatGhs(campaign.targetAmountPesewas)}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Users aria-hidden="true" className="h-4 w-4 text-gold-deep" />
            {campaign.contributorCount}{" "}
            {campaign.contributorCount === 1 ? "contributor" : "contributors"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock aria-hidden="true" className="h-4 w-4 text-gold-deep" />
            {daysLeftLabel(campaign.deadline)}
          </span>
        </div>
        <Link
          href={`/c/${campaign.slug}`}
          className="mt-6 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream transition hover:-translate-y-0.5"
        >
          Contribute
          <ArrowRight aria-hidden="true" className="h-4 w-4 text-gold-bright transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}
