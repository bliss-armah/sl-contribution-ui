import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import {
  ContributionStatusBadge,
  SiteShell,
  StatusBadge,
} from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { fetchAdminCampaigns } from "@/lib/campaigns";
import {
  contributionFeePesewas,
  fetchAdminContributions,
} from "@/lib/contributions";
import { formatDateTime, formatGhs } from "@/lib/format";
import type { AdminContribution } from "@/lib/types";

async function CampaignContributions({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
    fetchAdminContributions(session.token, id),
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

  const { contributions } = result;
  const successful = contributions.filter(
    (c) => c.status.toLowerCase() === "success",
  );
  const totals = {
    intended: sum(successful, (c) => c.amountPesewas),
    charged: sum(successful, (c) => c.chargedPesewas ?? 0),
    fee: sum(successful, (c) => contributionFeePesewas(c) ?? 0),
  };

  return (
    <>
      <Header title={title} />
      {campaign ? (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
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

      {contributions.length === 0 ? (
        <p className="mt-8 border-t border-zinc-200 pt-8 text-base leading-7 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          No contributions yet for this drive.
        </p>
      ) : (
        <>
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
            {successful.length} successful of {contributions.length}{" "}
            {contributions.length === 1 ? "attempt" : "attempts"}. Totals
            below count successful contributions only.
          </p>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  <Th>Contributor</Th>
                  <Th>Contact</Th>
                  <Th numeric>Intended</Th>
                  <Th numeric>Charged</Th>
                  <Th numeric>Fee</Th>
                  <Th>Status</Th>
                  <Th>Reference</Th>
                  <Th>Date</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {contributions.map((contribution) => (
                  <ContributionRow
                    key={contribution.id ?? contribution.reference}
                    contribution={contribution}
                  />
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-zinc-200 bg-zinc-50 font-medium dark:border-zinc-800 dark:bg-zinc-900">
                  <td className="px-4 py-3" colSpan={2}>
                    Successful total ({successful.length})
                  </td>
                  <td className="px-4 py-3 text-right">
                    {formatGhs(totals.intended)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {formatGhs(totals.charged)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {formatGhs(totals.fee)}
                  </td>
                  <td className="px-4 py-3" colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>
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

function Th({
  children,
  numeric = false,
}: {
  children: React.ReactNode;
  numeric?: boolean;
}) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 font-medium ${numeric ? "text-right" : ""}`}
    >
      {children}
    </th>
  );
}

function ContributionRow({
  contribution,
}: {
  contribution: AdminContribution;
}) {
  const fee = contributionFeePesewas(contribution);
  return (
    <tr className="align-top">
      <td className="px-4 py-3">
        <span className="font-medium">{contribution.name}</span>
        {contribution.anonymous ? (
          <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            Anonymous publicly
          </span>
        ) : null}
        {contribution.message ? (
          <span className="mt-1 block max-w-xs leading-6 text-zinc-500 dark:text-zinc-400">
            {contribution.message}
          </span>
        ) : null}
      </td>
      <td className="px-4 py-3">
        <span className="block">{contribution.phone || "—"}</span>
        <span className="block text-zinc-500 dark:text-zinc-400">
          {contribution.email || "—"}
        </span>
      </td>
      <td className="px-4 py-3 text-right font-medium">
        {formatGhs(contribution.amountPesewas)}
      </td>
      <td className="px-4 py-3 text-right">
        {typeof contribution.chargedPesewas === "number"
          ? formatGhs(contribution.chargedPesewas)
          : "—"}
      </td>
      <td className="px-4 py-3 text-right">
        {fee !== null ? formatGhs(fee) : "—"}
        {contribution.feeDrift ? (
          <span className="mt-1 block rounded-full bg-amber-100 px-2 py-0.5 text-center text-xs font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            Fee drift
          </span>
        ) : null}
      </td>
      <td className="px-4 py-3">
        <ContributionStatusBadge status={contribution.status} />
      </td>
      <td className="px-4 py-3">
        <code
          title={contribution.reference}
          className="break-all font-mono text-[13px] text-zinc-600 dark:text-zinc-400"
        >
          {contribution.reference}
        </code>
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-zinc-500 dark:text-zinc-400">
        {formatDateTime(contribution.createdAt)}
      </td>
    </tr>
  );
}

function sum(
  rows: AdminContribution[],
  pick: (row: AdminContribution) => number,
): number {
  return rows.reduce((total, row) => total + pick(row), 0);
}

export default function AdminCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base text-zinc-600 dark:text-zinc-400">Loading…</p>
        }
      >
        <CampaignContributions params={params} />
      </Suspense>
    </SiteShell>
  );
}
