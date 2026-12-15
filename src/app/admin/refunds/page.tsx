import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { LogoutButton } from "@/components/logout-button";
import { Pagination, parseOffset } from "@/components/pagination";
import { RefundActions } from "@/components/refund-actions";
import { RefundStatusBadge, SiteShell } from "@/components/ui";
import { fetchRefundRequests } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime, formatGhs } from "@/lib/format";
import type { RefundRequest, RefundStatus } from "@/lib/types";

const PAGE_LIMIT = 50;
const STATUSES: RefundStatus[] = [
  "pending",
  "processing",
  "processed",
  "rejected",
  "failed",
];

async function Refunds({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const rawStatus = Array.isArray(params.status)
    ? params.status[0]
    : params.status;
  const status = STATUSES.includes(rawStatus as RefundStatus)
    ? (rawStatus as RefundStatus)
    : undefined;
  const offset = parseOffset(params.offset);

  const header = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">Refunds</h1>
          <p className="mt-1 text-sm text-muted">
            Refund requests need a second admin account to approve: the
            admin who requests a refund cannot approve it. Approval
            queues the refund at Paystack; it is done only once
            Paystack confirms, and the contributor gets the full
            charged amount back.
          </p>
        </div>
        <LogoutButton />
      </div>
      <AdminNav current="/admin/refunds" />
    </>
  );

  if (session.apiDown) {
    return (
      <>
        {header}
        <p className="mt-8 text-base leading-7 text-ink-soft">
          The service is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }

  const page = await fetchRefundRequests(session.token, {
    status,
    limit: PAGE_LIMIT,
    offset,
  });

  return (
    <>
      {header}

      <nav aria-label="Filter by status" className="mt-8">
        <ul className="flex flex-wrap gap-2">
          <FilterLink label="All" active={!status} href="/admin/refunds" />
          {STATUSES.map((value) => (
            <FilterLink
              key={value}
              label={value[0].toUpperCase() + value.slice(1)}
              active={status === value}
              href={`/admin/refunds?status=${value}`}
            />
          ))}
        </ul>
      </nav>

      {page === null ? (
        <p className="mt-8 text-base leading-7 text-ink-soft">
          Could not load refund requests right now. Please try again
          shortly.
        </p>
      ) : page.refundRequests.length === 0 ? (
        <p className="mt-8 border-t border-line pt-8 text-base leading-7 text-ink-soft">
          {status
            ? `No ${status} refund requests.`
            : "No refund requests yet. Request one from a campaign's contributions table."}
        </p>
      ) : (
        <>
          <ul className="mt-5 flex flex-col gap-3 sm:mt-6 sm:gap-4">
            {page.refundRequests.map((refund) => (
              <RefundCard
                key={refund.id}
                refund={refund}
                myEmail={session.admin.email}
              />
            ))}
          </ul>
          <Pagination
            basePath="/admin/refunds"
            total={page.total}
            limit={page.limit}
            offset={page.offset}
            extraParams={status ? { status } : {}}
          />
        </>
      )}
    </>
  );
}

function FilterLink({
  label,
  active,
  href,
}: {
  label: string;
  active: boolean;
  href: string;
}) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition ${
          active
            ? "border-ink bg-ink text-cream"
            : "border-line bg-paper text-ink-soft hover:border-accent hover:text-ink"
        }`}
      >
        {label}
      </Link>
    </li>
  );
}

function RefundCard({
  refund,
  myEmail,
}: {
  refund: RefundRequest;
  myEmail: string;
}) {
  const pending = refund.status === "pending";
  return (
    <li
      className={`rounded-[1.75rem] border p-5 shadow-card sm:rounded-[2rem] sm:p-6 ${
        pending
          ? "border-accent-line bg-accent-bg/70"
          : "border-line bg-paper"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-2xl font-semibold tracking-[-0.02em]">
          {formatGhs(refund.amountPesewas)}
        </span>
        <RefundStatusBadge status={refund.status} />
        <span className="text-sm text-muted">
          {refund.campaignTitle}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted">
            Fee kept by Paystack (absorbed by Star Legends)
          </dt>
          <dd className="mt-0.5 font-medium">
            {refund.feeKeptPesewas !== null
              ? formatGhs(refund.feeKeptPesewas)
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Requested by</dt>
          <dd className="mt-0.5 font-medium break-all">
            {refund.requestedByEmail ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Requested</dt>
          <dd className="mt-0.5 font-medium">
            {formatDateTime(refund.createdAt)}
          </dd>
        </div>
        {refund.approvedByEmail ? (
          <div>
            <dt className="text-muted">Approved by</dt>
            <dd className="mt-0.5 font-medium break-all">
              {refund.approvedByEmail}
            </dd>
          </div>
        ) : null}
        {refund.rejectedByEmail ? (
          <div>
            <dt className="text-muted">Rejected by</dt>
            <dd className="mt-0.5 font-medium break-all">
              {refund.rejectedByEmail}
            </dd>
          </div>
        ) : null}
        {refund.decidedAt ? (
          <div>
            <dt className="text-muted">Decided</dt>
            <dd className="mt-0.5 font-medium">
              {formatDateTime(refund.decidedAt)}
            </dd>
          </div>
        ) : null}
        {refund.completedAt ? (
          <div>
            <dt className="text-muted">Completed</dt>
            <dd className="mt-0.5 font-medium">
              {formatDateTime(refund.completedAt)}
            </dd>
          </div>
        ) : null}
      </dl>
      {refund.status === "processing" ? (
        <p
          role="status"
          className="mt-3 rounded-2xl border border-accent-line bg-accent-bg px-4 py-3 text-sm leading-6 text-ink"
        >
          Processing at Paystack
          {refund.providerStatus
            ? ` (provider state: ${refund.providerStatus})`
            : ""}
          . Approved is not done: the full{" "}
          {formatGhs(refund.amountPesewas)} goes back to the contributor
          once Paystack confirms, and the campaign total drops only
          then.
        </p>
      ) : null}
      <p className="mt-3 text-sm leading-6">
        <span className="text-muted">Reason: </span>
        {refund.reason}
      </p>
      {refund.rejectReason ? (
        <p className="mt-1 text-sm leading-6">
          <span className="text-muted">
            Rejection reason:{" "}
          </span>
          {refund.rejectReason}
        </p>
      ) : null}
      {refund.failureReason ? (
        <p className="mt-1 text-sm leading-6 text-red">
          Provider failure: {refund.failureReason}. The approval can be
          retried.
        </p>
      ) : null}
      <p className="mt-2 text-sm text-muted">
        Reference{" "}
        <code className="break-all font-mono text-[13px]">
          {refund.reference}
        </code>
        {refund.providerRefundId ? (
          <>
            {" · Provider refund "}
            <code className="break-all font-mono text-[13px]">
              {refund.providerRefundId}
            </code>
          </>
        ) : null}
      </p>
      <RefundActions refund={refund} myEmail={myEmail} />
    </li>
  );
}

export default function AdminRefundsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base text-ink-soft">Loading…</p>
        }
      >
        <Refunds searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
