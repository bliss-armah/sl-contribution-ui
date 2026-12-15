"use client";

import { useState } from "react";
import { secondaryButtonClassName } from "./ui";
import { parseApiError } from "@/lib/api";
import { formatDateTime, formatGhs } from "@/lib/format";
import type { ReconciliationReport } from "@/lib/types";

const MISMATCH_LABELS: Record<string, string> = {
  missing_in_paystack: "Credited locally, missing on Paystack",
  not_success_in_paystack: "Not successful on Paystack",
  amount_mismatch: "Amount differs",
  fee_mismatch: "Fee differs",
  uncredited_in_paystack: "Successful on Paystack, never credited locally",
  local_missing_fee: "Local fee missing",
  refunded_in_paystack_not_local:
    "Refunded/reversed on Paystack, not recorded locally",
  paystack_refund_not_local:
    "Processed refund on Paystack, not reflected locally",
  local_refund_missing_in_paystack:
    "Local processed refund missing on Paystack",
  refund_amount_mismatch: "Refund amount differs",
};

function humanizeType(type: string): string {
  return (
    MISMATCH_LABELS[type] ??
    type.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())
  );
}

function amount(value: number | null): string {
  return value === null ? "—" : formatGhs(value);
}

/**
 * Local vs Paystack comparison. Initial report is fetched server-side
 * on page load; Refresh re-fetches through the route-handler proxy.
 */
export function ReconciliationView({
  initial,
}: {
  initial: ReconciliationReport | null;
}) {
  const [report, setReport] = useState<ReconciliationReport | null>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/reconciliation", {
        cache: "no-store",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(
          parseApiError(body, "Reconciliation could not be loaded.").message,
        );
        return;
      }
      setReport((await response.json()) as ReconciliationReport);
    } catch {
      setError("Could not reach the service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {report
            ? `Generated ${formatDateTime(report.generatedAt)}`
            : "Not loaded yet"}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={refresh}
          className={`${secondaryButtonClassName} disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {busy ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-red-bg px-3 py-2.5 text-sm text-red"
        >
          {error}
        </div>
      ) : null}

      {report === null ? (
        <p className="mt-6 text-base leading-7 text-ink-soft">
          Could not load reconciliation right now. Use Refresh to try
          again.
        </p>
      ) : !report.configured || report.summary === null ? (
        <p className="mt-6 rounded-2xl border border-line p-5 text-base leading-7 text-ink-soft">
          Payments are not configured yet, so there is nothing to reconcile
          against Paystack. Once Paystack keys are set, this page compares
          local records with Paystack transactions.
        </p>
      ) : (
        <>
          {report.truncated ? (
            <div
              role="alert"
              className="mt-4 rounded-xl bg-accent-bg px-3 py-2.5 text-sm leading-6 text-accent-deep"
            >
              This report was truncated: there are more transactions or
              refunds than one report covers, so totals and mismatches
              may be incomplete. Do not treat it as a clean comparison.
            </div>
          ) : null}

          <div className="mt-6 overflow-x-auto rounded-[1.5rem] sm:rounded-[2rem] bg-paper shadow-card">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-sand text-muted">
                  <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium" />
                  <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 text-right font-medium">
                    Local
                  </th>
                  <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 text-right font-medium">
                    Paystack
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <SummaryRow
                  label="Transactions"
                  local={String(report.summary.local.count)}
                  paystack={String(report.summary.paystack.count)}
                />
                <SummaryRow
                  label="Gross charged"
                  local={formatGhs(report.summary.local.grossPesewas)}
                  paystack={formatGhs(report.summary.paystack.grossPesewas)}
                />
                <SummaryRow
                  label="Fees"
                  local={formatGhs(report.summary.local.feesPesewas)}
                  paystack={formatGhs(report.summary.paystack.feesPesewas)}
                />
                <SummaryRow
                  label="Net"
                  local={formatGhs(report.summary.local.netPesewas)}
                  paystack={formatGhs(report.summary.paystack.netPesewas)}
                />
                <SummaryRow
                  label="Refunded"
                  local={`${report.summary.local.refundedCount} (${formatGhs(report.summary.local.refundedPesewas)})`}
                  paystack={
                    report.summary.paystack.refundedCount !== undefined &&
                    report.summary.paystack.refundedPesewas !== undefined
                      ? `${report.summary.paystack.refundedCount} (${formatGhs(report.summary.paystack.refundedPesewas)})`
                      : "—"
                  }
                />
              </tbody>
            </table>
          </div>

          <h2 className="mt-10 text-lg font-semibold tracking-tight">
            Mismatches ({report.summary.mismatchCount})
          </h2>
          {report.mismatches.length === 0 ? (
            <p className="mt-4 rounded-xl bg-green-bg px-3 py-2.5 sm:px-4 sm:py-3 text-sm leading-6 text-green">
              No mismatches. Local records and Paystack agree.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-[1.5rem] sm:rounded-[2rem] bg-paper shadow-card">
              <table className="w-full min-w-[38rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-sand text-muted">
                    <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">Type</th>
                    <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">
                      Reference
                    </th>
                    <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">Status</th>
                    <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 text-right font-medium">
                      Charged (local / Paystack)
                    </th>
                    <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 text-right font-medium">
                      Fee (local / Paystack)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.mismatches.map((mismatch, index) => (
                    <tr
                      key={`${mismatch.reference}-${mismatch.type}-${index}`}
                      className="align-top"
                    >
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">
                        {humanizeType(mismatch.type)}
                      </td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                        <code className="break-all font-mono text-[13px] text-ink-soft">
                          {mismatch.reference}
                        </code>
                      </td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                        {mismatch.localStatus ?? "—"} /{" "}
                        {mismatch.paystackStatus ?? "—"}
                      </td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">
                        {amount(mismatch.localChargedPesewas)} /{" "}
                        {amount(mismatch.paystackAmountPesewas)}
                      </td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">
                        {amount(mismatch.localFeePesewas)} /{" "}
                        {amount(mismatch.paystackFeePesewas)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SummaryRow({
  label,
  local,
  paystack,
}: {
  label: string;
  local: string;
  paystack: string;
}) {
  return (
    <tr>
      <th scope="row" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">
        {label}
      </th>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">{local}</td>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">{paystack}</td>
    </tr>
  );
}
