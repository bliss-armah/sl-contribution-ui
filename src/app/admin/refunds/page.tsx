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
          <h1 className="text-2xl font-semibold tracking-tight">Refunds</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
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
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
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
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Could not load refund requests right now. Please try again
          shortly.
        </p>
      ) : page.refundRequests.length === 0 ? (
        <p className="mt-8 border-t border-zinc-200 pt-8 text-base leading-7 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {status
            ? `No ${status} refund requests.`
            : "No refund requests yet. Request one from a campaign's contributions table."}
        </p>
      ) : (
        <>
          <ul className="mt-6 flex flex-col gap-4">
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
        className={`inline-block rounded-full border px-3.5 py-1.5 text-sm font-medium ${
          active
            ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
            : "border-zinc-300 text-zinc-900 dark:border-zinc-700 dark:text-zinc-50"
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
      className={`rounded-2xl border p-5 ${
        pending
          ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-lg font-semibold">
          {formatGhs(refund.amountPesewas)}
        </span>
        <RefundStatusBadge status={refund.status} />
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {refund.campaignTitle}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-zinc-500 dark:text-zinc-400">
            Fee kept by Paystack (absorbed by Star Legends)
          </dt>
          <dd className="mt-0.5 font-medium">
            {refund.feeKeptPesewas !== null
              ? formatGhs(refund.feeKeptPesewas)
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500 dark:text-zinc-400">Requested by</dt>
          <dd className="mt-0.5 font-medium break-all">
            {refund.requestedByEmail ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500 dark:text-zinc-400">Requested</dt>
          <dd className="mt-0.5 font-medium">
            {formatDateTime(refund.createdAt)}
          </dd>
        </div>
        {refund.approvedByEmail ? (
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Approved by</dt>
            <dd className="mt-0.5 font-medium break-all">
              {refund.approvedByEmail}
            </dd>
          </div>
        ) : null}
        {refund.rejectedByEmail ? (
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Rejected by</dt>
            <dd className="mt-0.5 font-medium break-all">
              {refund.rejectedByEmail}
            </dd>
          </div>
        ) : null}
        {refund.decidedAt ? (
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Decided</dt>
            <dd className="mt-0.5 font-medium">
              {formatDateTime(refund.decidedAt)}
            </dd>
          </div>
        ) : null}
        {refund.completedAt ? (
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Completed</dt>
            <dd className="mt-0.5 font-medium">
              {formatDateTime(refund.completedAt)}
            </dd>
          </div>
        ) : null}
      </dl>
      {refund.status === "processing" ? (
        <p
          role="status"
          className="mt-3 rounded-lg bg-amber-50 px-3 py-2.5 text-sm leading-6 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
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
        <span className="text-zinc-500 dark:text-zinc-400">Reason: </span>
        {refund.reason}
      </p>
      {refund.rejectReason ? (
        <p className="mt-1 text-sm leading-6">
          <span className="text-zinc-500 dark:text-zinc-400">
            Rejection reason:{" "}
          </span>
          {refund.rejectReason}
        </p>
      ) : null}
      {refund.failureReason ? (
        <p className="mt-1 text-sm leading-6 text-red-700 dark:text-red-400">
          Provider failure: {refund.failureReason}. The approval can be
          retried.
        </p>
      ) : null}
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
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
          <p className="text-base text-zinc-600 dark:text-zinc-400">Loading…</p>
        }
      >
        <Refunds searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
