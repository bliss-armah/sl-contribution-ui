import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { ContributionsTable } from "@/components/contributions-table";
import { LogoutButton } from "@/components/logout-button";
import { Pagination, parseOffset } from "@/components/pagination";
import { SiteShell, StatusBadge } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { fetchAdminCampaigns } from "@/lib/campaigns";
import { fetchAdminContributions } from "@/lib/contributions";
import { formatGhs } from "@/lib/format";

const PAGE_LIMIT = 50;

async function CampaignContributions({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const offset = parseOffset((await searchParams).offset);
  const session = await requireAdmin();

  if (session.apiDown) {
    return (
      <>
        <Header title="Contributions" />
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          The service is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }

  const [result, campaigns] = await Promise.all([
    fetchAdminContributions(session.token, id, { limit: PAGE_LIMIT, offset }),
    fetchAdminCampaigns(session.token),
  ]);
  const campaign = campaigns?.find((c) => c.id === id) ?? null;
  const title = campaign ? campaign.title : "Contributions";

  if (result.state === "not-found") {
    return (
      <>
        <Header title={title} />
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          This contribution drive could not be found.
        </p>
      </>
    );
  }

  if (result.state === "unavailable") {
    return (
      <>
        <Header title={title} />
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Could not load contributions right now. Please try again shortly.
        </p>
      </>
    );
  }

  const { contributions, total, limit } = result;
  const successfulOnPage = contributions.filter(
    (c) => c.status.toLowerCase() === "success",
  ).length;

  return (
    <>
      <Header title={title} />
      <AdminNav current="/admin" />
      {campaign ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
          <StatusBadge status={campaign.status} />
          <span>
            {formatGhs(campaign.raisedAmountPesewas)} raised of{" "}
            {formatGhs(campaign.targetAmountPesewas)}
          </span>
          {campaign.status === "active" ? (
            <Link
              href={`/c/${campaign.slug}`}
              className="font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-50"
            >
              View public page
            </Link>
          ) : null}
        </div>
      ) : null}

      {total === 0 ? (
        <p className="mt-8 border-t border-zinc-200 pt-8 text-base leading-7 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          No contributions yet for this drive.
        </p>
      ) : (
        <>
          <p className="mt-6 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            {total} {total === 1 ? "contribution attempt" : "contribution attempts"} in
            total, {successfulOnPage} successful on this page. Phone and
            email are masked; revealing them is recorded in the audit log.
          </p>
          <ContributionsTable contributions={contributions} />
          <Pagination
            basePath={`/admin/campaigns/${id}`}
            total={total}
            limit={limit}
            offset={result.offset}
          />
        </>
      )}
    </>
  );
}

function Header({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <Link
          href="/admin"
          className="text-sm font-medium underline underline-offset-4"
        >
          Back to contributions
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      <LogoutButton />
    </div>
  );
}

export default function AdminCampaignPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base text-zinc-600 dark:text-zinc-400">Loading…</p>
        }
      >
        <CampaignContributions params={params} searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
