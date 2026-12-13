import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { KillSwitch } from "@/components/kill-switch";
import { LogoutButton } from "@/components/logout-button";
import {
  SiteShell,
  StatusBadge,
  primaryButtonClassName,
} from "@/components/ui";
import { fetchAdminDashboard } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { fetchAdminCampaigns } from "@/lib/campaigns";
import { formatDate, formatGhs } from "@/lib/format";

async function Dashboard() {
  const session = await requireAdmin();

  if (session.apiDown) {
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Contributions</h1>
          <LogoutButton />
        </div>
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          The service is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }

  const [campaigns, dashboard] = await Promise.all([
    fetchAdminCampaigns(session.token),
    fetchAdminDashboard(session.token),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Contributions</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Logged in as {session.admin.displayName} ({session.admin.email})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/new" className={primaryButtonClassName}>
            New contribution
          </Link>
          <LogoutButton />
        </div>
      </div>

      <AdminNav current="/admin" />

      {dashboard ? (
        <>
          <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Raised all-time"
              value={formatGhs(dashboard.totalRaisedPesewas)}
            />
            <StatCard
              label="Contributions"
              value={String(dashboard.contributionsCount)}
            />
            <StatCard
              label="Campaigns"
              value={`${dashboard.activeCampaigns} active of ${dashboard.totalCampaigns}`}
            />
            <StatCard
              label="Pending refund requests"
              value={String(dashboard.pendingRefundRequests)}
              href="/admin/refunds?status=pending"
            />
          </dl>
          <div className="mt-4">
            <KillSwitch enabled={dashboard.contributionsEnabled} />
          </div>
        </>
      ) : (
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Dashboard totals could not be loaded right now.
        </p>
      )}

      <h2 className="mt-10 text-lg font-semibold tracking-tight">Campaigns</h2>
      {campaigns === null ? (
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Could not load contributions right now. Please try again shortly.
        </p>
      ) : campaigns.length === 0 ? (
        <div className="mt-10 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            No contributions yet. Create the first one to get a shareable page.
          </p>
          <Link href="/admin/new" className={`${primaryButtonClassName} mt-5`}>
            New contribution
          </Link>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {campaigns.map((campaign) => (
            <li key={campaign.id} className="py-5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-base font-semibold">
                  <Link
                    href={`/admin/campaigns/${campaign.id}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {campaign.title}
                  </Link>
                </h2>
                <StatusBadge status={campaign.status} />
                <Link
                  href={`/admin/campaigns/${campaign.id}`}
                  className="text-sm font-medium underline underline-offset-4"
                >
                  View contributions
                </Link>
                {campaign.status === "active" ? (
                  <Link
                    href={`/c/${campaign.slug}`}
                    className="text-sm font-medium underline underline-offset-4"
                  >
                    View public page
                  </Link>
                ) : null}
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">Target</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatGhs(campaign.targetAmountPesewas)}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">Raised</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatGhs(campaign.raisedAmountPesewas)}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">Contributors</dt>
                  <dd className="mt-0.5 font-medium">{campaign.contributorCount}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">Deadline</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatDate(campaign.deadline)}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  const inner = (
    <>
      <dt className="text-sm text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tracking-tight">{value}</dd>
    </>
  );
  const className =
    "block rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800";
  return href ? (
    <Link href={href} className={`${className} hover:border-zinc-400 dark:hover:border-zinc-600`}>
      {inner}
    </Link>
  ) : (
    <div className={className}>{inner}</div>
  );
}

export default function AdminPage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base text-zinc-600 dark:text-zinc-400">Loading…</p>
        }
      >
        <Dashboard />
      </Suspense>
    </SiteShell>
  );
}
