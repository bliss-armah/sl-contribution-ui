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
          <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">Contributions</h1>
          <LogoutButton />
        </div>
        <p className="mt-8 text-base leading-7 text-ink-soft">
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
          <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">Contributions</h1>
          <p className="mt-1 text-sm text-muted">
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
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-4">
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
        <p className="mt-8 text-base leading-7 text-ink-soft">
          Dashboard totals could not be loaded right now.
        </p>
      )}

      <h2 className="mt-8 text-xl font-semibold sm:mt-10 sm:text-2xl tracking-tight">Campaigns</h2>
      {campaigns === null ? (
        <p className="mt-8 text-base leading-7 text-ink-soft">
          Could not load contributions right now. Please try again shortly.
        </p>
      ) : campaigns.length === 0 ? (
        <div className="mt-10 border-t border-line pt-8">
          <p className="text-base leading-7 text-ink-soft">
            No contributions yet. Create the first one to get a shareable page.
          </p>
          <Link href="/admin/new" className={`${primaryButtonClassName} mt-5`}>
            New contribution
          </Link>
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-3 sm:mt-6 sm:gap-4">
          {campaigns.map((campaign) => (
            <li key={campaign.id} className="rounded-[1.75rem] bg-paper px-5 py-4 shadow-card sm:rounded-[2rem] sm:px-6 sm:py-5">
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
                  className="inline-block py-1 text-sm font-medium underline underline-offset-4"
                >
                  View contributions
                </Link>
                {campaign.status === "active" ? (
                  <Link
                    href={`/c/${campaign.slug}`}
                    className="inline-block py-1 text-sm font-medium underline underline-offset-4"
                  >
                    View public page
                  </Link>
                ) : null}
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-muted">Target</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatGhs(campaign.targetAmountPesewas)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Raised</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatGhs(campaign.raisedAmountPesewas)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Contributors</dt>
                  <dd className="mt-0.5 font-medium">{campaign.contributorCount}</dd>
                </div>
                <div>
                  <dt className="text-muted">Deadline</dt>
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
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-deep">{label}</dt>
      <dd className="mt-1.5 text-2xl font-semibold sm:mt-2 sm:text-3xl tracking-[-0.02em] text-ink">{value}</dd>
    </>
  );
  const className =
    "block rounded-[1.5rem] bg-paper p-4 shadow-card sm:rounded-[2rem] sm:p-6";
  return href ? (
    <Link href={href} className={`${className} hover:border-accent`}>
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
          <p className="text-base text-ink-soft">Loading…</p>
        }
      >
        <Dashboard />
      </Suspense>
    </SiteShell>
  );
}
