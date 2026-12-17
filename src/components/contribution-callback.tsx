"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { primaryButtonClassName, secondaryButtonClassName } from "./ui";
import { API_URL } from "@/lib/api";
import { formatGhs } from "@/lib/format";
import type { ContributionStatusResponse } from "@/lib/types";

const POLL_INTERVAL_MS = 2_000;
const POLL_TIMEOUT_MS = 60_000;

type CallbackState =
  | { kind: "missing" }
  | { kind: "checking"; reference: string }
  | { kind: "success"; reference: string; result: ContributionStatusResponse }
  | { kind: "failed"; reference: string; result: ContributionStatusResponse | null }
  | { kind: "timeout"; reference: string; result: ContributionStatusResponse | null };

export function ContributionCallback() {
  const searchParams = useSearchParams();
  // Paystack returns ?reference=... (older integrations use ?trxref=...).
  const reference =
    searchParams.get("reference") ?? searchParams.get("trxref");

  // Only terminal outcomes are stored; "missing" and "checking" are
  // derived from the reference so they can never go stale.
  const [outcome, setOutcome] = useState<CallbackState | null>(null);
  const state: CallbackState = !reference
    ? { kind: "missing" }
    : outcome && outcome.kind !== "missing" && outcome.reference === reference
      ? outcome
      : { kind: "checking", reference };

  useEffect(() => {
    if (!reference) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    let lastResult: ContributionStatusResponse | null = null;

    async function poll() {
      try {
        const response = await fetch(
          `${API_URL}/contributions/${encodeURIComponent(reference as string)}/status`,
          { cache: "no-store" },
        );
        if (response.ok) {
          const data = (await response
            .json()
            .catch(() => null)) as ContributionStatusResponse | null;
          if (data && typeof data.status === "string") {
            lastResult = data;
            const status = data.status.toLowerCase();
            if (status === "success") {
              if (!cancelled) {
                setOutcome({ kind: "success", reference: reference as string, result: data });
              }
              return;
            }
            if (status === "failed" || status === "abandoned") {
              if (!cancelled) {
                setOutcome({ kind: "failed", reference: reference as string, result: data });
              }
              return;
            }
            // initiated / pending / anything else: keep checking.
          }
        }
        // Non-OK or malformed: not proof of failure. Keep polling
        // until the deadline, then say so honestly.
      } catch {
        // Network blip: same, keep polling until the deadline.
      }

      if (cancelled) return;
      if (Date.now() >= deadline) {
        setOutcome({
          kind: "timeout",
          reference: reference as string,
          result: lastResult,
        });
        return;
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    }

    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [reference]);

  if (state.kind === "missing") {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-[1.75rem] bg-paper p-6 shadow-lift sm:rounded-[2rem] sm:p-10">
        <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">
          We could not find your payment reference
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">
          This page needs the reference from your payment link to check
          whether a contribution went through. If you just paid, open
          the contribution page you gave to and look for your name in
          the recent contributors, and keep your payment reference for
          your records.
        </p>
        <Link href="/" className={`${primaryButtonClassName} mt-6`}>
          Back to all contributions
        </Link>
      </div>
    );
  }

  if (state.kind === "checking") {
    return (
      <div aria-live="polite" className="mx-auto w-full max-w-2xl rounded-[1.75rem] bg-paper p-6 shadow-lift sm:rounded-[2rem] sm:p-10">
        <Spinner />
        <h1 className="mt-5 text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">
          Confirming your payment
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">
          We are checking with the payment provider. This usually takes a
          few seconds. Please keep this page open and do not pay again.
        </p>
        <ReferenceLine reference={state.reference} />
      </div>
    );
  }

  if (state.kind === "success") {
    const { result } = state;
    return (
      <div className="mx-auto w-full max-w-2xl rounded-[1.75rem] bg-paper p-6 shadow-lift sm:rounded-[2rem] sm:p-10">
        <span className="inline-flex h-14 w-14 items-center sm:h-16 sm:w-16 justify-center rounded-full bg-green-bg text-green ring-4 ring-green-bg/60">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <h1 className="mt-5 text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">
          Thank you, your contribution is confirmed
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">
          You gave{" "}
          <span className="text-xl font-semibold tracking-[-0.02em] text-ink">
            {formatGhs(result.amountPesewas)}
          </span>{" "}
          to {result.campaign.title}. Keep the receipt reference
          below for your records.
        </p>
        <ReferenceLine reference={state.reference} />
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `I just gave ${formatGhs(result.amountPesewas)} to ${result.campaign.title} on Star Legends. Join me: https://starlegends.org/c/${result.campaign.slug}`,
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryButtonClassName}
          >
            Share on WhatsApp
          </a>
          <Link
            href={`/c/${result.campaign.slug}`}
            className={secondaryButtonClassName}
          >
            Back to the contribution page
          </Link>
          <Link href="/" className={secondaryButtonClassName}>
            All contributions
          </Link>
        </div>
        <div className="mt-6 rounded-2xl border border-line bg-sand px-4 py-4 sm:px-5">
          <p className="text-[15px] font-semibold text-ink">
            Keep track of your giving
          </p>
          <p className="mt-1 text-sm leading-6 text-ink-soft">
            Create a free account to claim this contribution, collect
            badges and appear on the leaderboard. Contributing never
            needs an account.
          </p>
          <Link
            href="/register"
            className="mt-2 inline-block py-1 text-sm font-semibold text-accent-deep underline underline-offset-4"
          >
            Create your account
          </Link>
        </div>
      </div>
    );
  }

  if (state.kind === "failed") {
    const slug = state.result?.campaign?.slug;
    return (
      <div className="mx-auto w-full max-w-2xl rounded-[1.75rem] bg-paper p-6 shadow-lift sm:rounded-[2rem] sm:p-10">
        <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">
          This payment did not go through
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">
          No contribution was recorded for this attempt
          {state.result
            ? ` toward ${state.result.campaign.title}`
            : ""}
          . Before paying again, check whether money left your
          account. If it did, please wait rather than paying again:
          the payment may still be confirmed, and paying again could
          charge you twice. Keep the reference below if you need to
          ask about it. If no money left your account, you are
          welcome to try again.
        </p>
        <ReferenceLine reference={state.reference} />
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          {slug ? (
            <Link href={`/c/${slug}`} className={primaryButtonClassName}>
              Try again
            </Link>
          ) : null}
          <Link
            href="/"
            className={slug ? secondaryButtonClassName : primaryButtonClassName}
          >
            All contributions
          </Link>
        </div>
      </div>
    );
  }

  // Timeout: still unconfirmed after a minute. Do not claim success or
  // failure; mobile money confirmations can land late.
  const slug = state.result?.campaign?.slug;
  return (
    <div className="mx-auto w-full max-w-2xl rounded-[1.75rem] bg-paper p-6 shadow-lift sm:rounded-[2rem] sm:p-10">
      <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">
        Your payment is still being confirmed
      </h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">
        We could not confirm this payment yet. It may still go through,
        especially with mobile money, so please do not pay again yet.
        Keep the receipt reference below for your records, and look
        for your contribution on the campaign page in a few minutes.
      </p>
      <ReferenceLine reference={state.reference} />
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
        {slug ? (
          <Link href={`/c/${slug}`} className={primaryButtonClassName}>
            Check the contribution page
          </Link>
        ) : null}
        <Link
          href="/"
          className={slug ? secondaryButtonClassName : primaryButtonClassName}
        >
          All contributions
        </Link>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-10 w-10 animate-spin text-accent-deep"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-25"
      />
      <path
        d="M22 12a10 10 0 0 0-10-10v3a7 7 0 0 1 7 7h3z"
        fill="currentColor"
        className="opacity-75"
      />
    </svg>
  );
}

function ReferenceLine({ reference }: { reference: string }) {
  return (
    <p className="mt-5 text-sm text-muted">
      Receipt reference:{" "}
      <code className="break-all rounded-lg border border-line bg-sand px-2 py-1 font-mono text-[13px] font-medium text-ink">
        {reference}
      </code>
    </p>
  );
}
