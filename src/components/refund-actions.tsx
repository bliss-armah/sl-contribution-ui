"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "./confirm-dialog";
import { inputClassName, labelClassName, secondaryButtonClassName } from "./ui";
import { parseApiError } from "@/lib/api";
import { formatGhs } from "@/lib/format";
import type { RefundRequest } from "@/lib/types";

/**
 * Approve/reject actions for one refund request. Maker-checker: the
 * admin who requested a refund cannot approve it, so approve is
 * disabled with the reason shown; the API also enforces this (403
 * MAKER_CHECKER_VIOLATION). Failed approvals can be retried.
 * Approval only queues the refund at Paystack: the contributor gets
 * the full charged amount back once Paystack confirms, and the fee
 * Paystack keeps is absorbed by Star Legends, never deducted.
 */
export function RefundActions({
  refund,
  myEmail,
}: {
  refund: RefundRequest;
  myEmail: string;
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const mine =
    refund.requestedByEmail !== null &&
    refund.requestedByEmail.toLowerCase() === myEmail.toLowerCase();
  const canApprove = refund.status === "pending" || refund.status === "failed";
  const canReject = refund.status === "pending";

  async function act(kind: "approve" | "reject") {
    if (kind === "reject" && rejectReason.trim().length < 3) {
      setError("Give a reason for rejecting (at least 3 characters).");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/refund-requests/${encodeURIComponent(refund.id)}/${kind}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body:
            kind === "reject"
              ? JSON.stringify({ reason: rejectReason.trim() })
              : undefined,
        },
      );
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(
          body,
          kind === "approve"
            ? "The refund could not be approved."
            : "The refund request could not be rejected.",
        );
        if (parsed.code === "MAKER_CHECKER_VIOLATION") {
          setError(
            "You requested this refund; a second admin must approve it.",
          );
        } else if (
          response.status === 502 ||
          parsed.code === "REFUND_PROVIDER_FAILED"
        ) {
          setError(
            "The payment provider could not process this refund. Nothing was refunded. You can retry the approval.",
          );
        } else if (parsed.code === "REFUND_IN_PROGRESS") {
          setError(
            "This refund is already being processed. Refresh in a moment to see the result.",
          );
        } else {
          setError(parsed.message);
        }
        return;
      }
      setDialog(null);
      setNotice(
        kind === "approve"
          ? `Refund of ${formatGhs(refund.amountPesewas)} approved and processing at Paystack. It is not done yet: the contributor gets the full amount back once Paystack confirms.`
          : "Refund request rejected.",
      );
      router.refresh();
    } catch {
      setError("Could not reach the service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!canApprove && !canReject && !notice) return null;

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-2">
        {canApprove ? (
          <button
            type="button"
            disabled={mine}
            title={
              mine
                ? "You requested this refund; a second admin must approve"
                : undefined
            }
            onClick={() => {
              setError(null);
              setDialog("approve");
            }}
            className={`${secondaryButtonClassName} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {refund.status === "failed" ? "Retry approval" : "Approve refund"}
          </button>
        ) : null}
        {canReject ? (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setDialog("reject");
            }}
            className={secondaryButtonClassName}
          >
            Reject
          </button>
        ) : null}
      </div>
      {canApprove && mine ? (
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          You requested this refund; a second admin must approve it.
        </p>
      ) : null}
      {notice ? (
        <p
          role="status"
          className="mt-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
        >
          {notice}
        </p>
      ) : null}

      {dialog === "approve" ? (
        <ConfirmDialog
          title="Approve this refund?"
          confirmLabel={`Refund ${formatGhs(refund.amountPesewas)}`}
          busy={busy}
          error={error}
          onConfirm={() => act("approve")}
          onCancel={() => setDialog(null)}
        >
          <p>
            The full {formatGhs(refund.amountPesewas)} charged goes back
            to the contributor for “{refund.campaignTitle}”, including
            the processing fee.{" "}
            {refund.feeKeptPesewas !== null
              ? `Paystack keeps its ${formatGhs(refund.feeKeptPesewas)} processing fee, and Star Legends absorbs it; it is not deducted from the contributor.`
              : "Paystack keeps its processing fee, and Star Legends absorbs it; it is not deducted from the contributor."}{" "}
            Approving queues the refund at Paystack; it completes once
            Paystack confirms. This cannot be undone.
          </p>
        </ConfirmDialog>
      ) : null}
      {dialog === "reject" ? (
        <ConfirmDialog
          title="Reject this refund request?"
          confirmLabel="Reject request"
          busy={busy}
          error={error}
          onConfirm={() => act("reject")}
          onCancel={() => setDialog(null)}
        >
          <p>The contribution stays as it is. Say why for the record.</p>
          <div className="mt-4">
            <label htmlFor={`reject-reason-${refund.id}`} className={labelClassName}>
              Reason
            </label>
            <textarea
              id={`reject-reason-${refund.id}`}
              rows={3}
              maxLength={500}
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              className={`${inputClassName} mt-1.5`}
              placeholder="e.g. Contributor confirmed the payment was intended"
            />
          </div>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
