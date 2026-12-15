"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "./confirm-dialog";
import {
  ContributionStatusBadge,
  inputClassName,
  labelClassName,
} from "./ui";
import { parseApiError } from "@/lib/api";
import { contributionFeePesewas } from "@/lib/contributions";
import { formatDateTime, formatGhs } from "@/lib/format";
import type { AdminContribution, RevealedContact } from "@/lib/types";

/**
 * Admin contributions table for one page of results. Phone/email
 * arrive masked; Reveal fetches the full values through the proxy
 * (the API audit-logs every reveal). Successful contributions can
 * have a refund requested, which a second admin must approve.
 */
export function ContributionsTable({
  contributions,
}: {
  contributions: AdminContribution[];
}) {
  const successful = contributions.filter(
    (c) => c.status.toLowerCase() === "success",
  );
  const totals = {
    intended: sum(successful, (c) => c.amountPesewas),
    charged: sum(successful, (c) => c.chargedPesewas ?? 0),
    fee: sum(successful, (c) => contributionFeePesewas(c) ?? 0),
  };

  return (
    <div className="mt-4 overflow-x-auto rounded-[1.5rem] sm:rounded-[2rem] bg-paper shadow-card">
      <table className="w-full min-w-[56rem] text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-sand text-muted">
            <Th>Contributor</Th>
            <Th>Contact</Th>
            <Th numeric>Intended</Th>
            <Th numeric>Charged</Th>
            <Th numeric>Fee</Th>
            <Th>Status</Th>
            <Th>Reference</Th>
            <Th>Date</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {contributions.map((contribution) => (
            <ContributionRow
              key={contribution.id ?? contribution.reference}
              contribution={contribution}
            />
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-line bg-sand font-medium">
            <td className="px-3 py-2.5 sm:px-4 sm:py-3" colSpan={2}>
              Successful total on this page ({successful.length})
            </td>
            <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">
              {formatGhs(totals.intended)}
            </td>
            <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">
              {formatGhs(totals.charged)}
            </td>
            <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">{formatGhs(totals.fee)}</td>
            <td className="px-3 py-2.5 sm:px-4 sm:py-3" colSpan={4} />
          </tr>
        </tfoot>
      </table>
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
      className={`px-3 py-2.5 sm:px-4 sm:py-3 font-medium ${numeric ? "text-right" : ""}`}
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
  const router = useRouter();
  const fee = contributionFeePesewas(contribution);
  const [revealed, setRevealed] = useState<RevealedContact | null>(null);
  const [revealBusy, setRevealBusy] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [refundBusy, setRefundBusy] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function reveal() {
    if (!contribution.id) return;
    setRevealBusy(true);
    setRowError(null);
    try {
      const response = await fetch(
        `/api/admin/contributions/${encodeURIComponent(contribution.id)}/reveal`,
        { cache: "no-store" },
      );
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setRowError(
          parseApiError(body, "Contact details could not be revealed.")
            .message,
        );
        return;
      }
      setRevealed((await response.json()) as RevealedContact);
    } catch {
      setRowError("Could not reach the service. Please try again.");
    } finally {
      setRevealBusy(false);
    }
  }

  async function requestRefund() {
    if (!contribution.id) return;
    if (refundReason.trim().length < 3) {
      setRefundError("Give a reason for the refund (at least 3 characters).");
      return;
    }
    setRefundBusy(true);
    setRefundError(null);
    try {
      const response = await fetch(
        `/api/admin/contributions/${encodeURIComponent(contribution.id)}/refund-requests`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: refundReason.trim() }),
        },
      );
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(
          body,
          "The refund request could not be created.",
        );
        if (parsed.code === "REFUND_ALREADY_EXISTS") {
          setRefundError(
            "A refund for this contribution already exists. Check the Refunds page.",
          );
        } else if (parsed.code === "CONTRIBUTION_NOT_REFUNDABLE") {
          setRefundError(
            "This contribution cannot be refunded. Only successful contributions can be refunded.",
          );
        } else {
          setRefundError(parsed.message);
        }
        return;
      }
      setRefundOpen(false);
      setRefundReason("");
      setNotice(
        "Refund requested. A second admin must approve it on the Refunds page.",
      );
      router.refresh();
    } catch {
      setRefundError("Could not reach the service. Please try again.");
    } finally {
      setRefundBusy(false);
    }
  }

  const actionButtonClass =
    "inline-block rounded-xl border border-line-strong px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <tr className="align-top">
      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
        <span className="font-medium">{contribution.name}</span>
        {contribution.anonymous ? (
          <span className="ml-2 rounded-full bg-sand px-2 py-0.5 text-xs text-ink-soft">
            Anonymous publicly
          </span>
        ) : null}
        {contribution.message ? (
          <span className="mt-1 block max-w-xs leading-6 text-muted">
            {contribution.message}
          </span>
        ) : null}
      </td>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
        <span className="block">
          {(revealed ? revealed.phone : contribution.phone) || "—"}
        </span>
        <span className="block break-all text-muted">
          {(revealed ? revealed.email : contribution.email) || "—"}
        </span>
        {revealed ? (
          <span className="mt-1 block text-xs text-muted">
            Reveal recorded in the audit log.
          </span>
        ) : contribution.id ? (
          <button
            type="button"
            disabled={revealBusy}
            onClick={reveal}
            title="Showing full contact details is recorded in the audit log"
            className="mt-1.5 text-sm font-medium underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {revealBusy ? "Revealing…" : "Reveal"}
          </button>
        ) : null}
        {rowError ? (
          <span role="alert" className="mt-1 block text-sm text-red">
            {rowError}
          </span>
        ) : null}
      </td>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right font-medium">
        {formatGhs(contribution.amountPesewas)}
      </td>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">
        {typeof contribution.chargedPesewas === "number"
          ? formatGhs(contribution.chargedPesewas)
          : "—"}
      </td>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3 text-right">
        {fee !== null ? formatGhs(fee) : "—"}
        {contribution.feeDrift ? (
          <span className="mt-1 block rounded-full bg-accent-bg px-2 py-0.5 text-center text-xs font-medium text-accent-deep">
            Fee drift
          </span>
        ) : null}
      </td>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
        <ContributionStatusBadge status={contribution.status} />
      </td>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
        <code
          title={contribution.reference}
          className="break-all font-mono text-[13px] text-ink-soft"
        >
          {contribution.reference}
        </code>
      </td>
      <td className="whitespace-nowrap px-3 py-2.5 sm:px-4 sm:py-3 text-muted">
        {formatDateTime(contribution.createdAt)}
      </td>
      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
        {contribution.status.toLowerCase() === "success" &&
        contribution.id ? (
          <button
            type="button"
            onClick={() => {
              setRefundError(null);
              setRefundOpen(true);
            }}
            className={actionButtonClass}
          >
            Request refund
          </button>
        ) : null}
        {notice ? (
          <span
            role="status"
            className="mt-2 block max-w-[14rem] rounded-xl bg-green-bg px-2.5 py-2 text-sm leading-5 text-green"
          >
            {notice}
          </span>
        ) : null}
        {refundOpen ? (
          <ConfirmDialog
            title="Request a refund?"
            confirmLabel="Request refund"
            busy={refundBusy}
            error={refundError}
            onConfirm={requestRefund}
            onCancel={() => setRefundOpen(false)}
          >
            <p>
              This asks for {formatGhs(contribution.amountPesewas)} to go
              back to {contribution.name}. The processing fee is not
              refunded. A second admin must approve before any money moves.
            </p>
            <div className="mt-4">
              <label
                htmlFor={`refund-reason-${contribution.id}`}
                className={labelClassName}
              >
                Reason
              </label>
              <textarea
                id={`refund-reason-${contribution.id}`}
                rows={3}
                maxLength={500}
                value={refundReason}
                onChange={(event) => setRefundReason(event.target.value)}
                className={`${inputClassName} mt-1.5`}
                placeholder="e.g. Duplicate payment, contributor paid twice"
              />
            </div>
          </ConfirmDialog>
        ) : null}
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
