"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  PausedBanner,
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from "./ui";
import { parseApiError } from "@/lib/api";
import {
  chargedPesewas,
  formatGhs,
  isValidGhanaPhone,
  normalizeGhanaPhone,
  parseGhsToPesewas,
  processingPesewas,
} from "@/lib/format";
import type { ApiFieldError, CreateContributionResponse } from "@/lib/types";

const PRESET_PESEWAS = [1_000, 2_000, 5_000, 10_000, 20_000];
const MIN_PESEWAS = 100; // GH₵1
const MAX_PESEWAS = 10_000_000; // GH₵100,000

// Server field name -> form field name, for error placement.
const FIELD_MAP: Record<string, string> = {
  amountPesewas: "amount",
  amount: "amount",
  name: "name",
  phone: "phone",
  email: "email",
  anonymous: "anonymous",
  message: "message",
};

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function ContributeForm({
  slug,
  paused = false,
  paymentsOpen = true,
  contributor = null,
}: {
  slug: string;
  paused?: boolean;
  paymentsOpen?: boolean;
  /** Signed-in contributor, when there is one: prefills name/email and
   * the contribution is attached to their account server-side. */
  contributor?: { displayName: string; email: string } | null;
}) {
  const [preset, setPreset] = useState<number | null>(5_000);
  const [customAmount, setCustomAmount] = useState("");
  const [name, setName] = useState(contributor?.displayName ?? "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(contributor?.email ?? "");
  const [anonymous, setAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldError[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notOpenYet, setNotOpenYet] = useState(!paymentsOpen);
  const [pausedNow, setPausedNow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  // Signed in, but the API could not link this contribution to the
  // account: hold the payment hand-off behind a warning instead of
  // auto-redirecting, so it is never a silent surprise later.
  const [unlinked, setUnlinked] = useState<{
    authorizationUrl: string;
    reference: string | null;
  } | null>(null);

  // Idempotency-Key lifecycle: one key per payment intent. The key is
  // minted on the first submit for a given payload and kept across
  // retries of that exact payload (double-click, network drop, 503), so
  // the API can return the same reference instead of creating a second
  // payable one. If any detail changes after a failure, the fingerprint
  // no longer matches and a fresh key is minted: a changed amount is a
  // new intent, and reusing the old key could replay the old charge.
  const attemptRef = useRef<{ key: string; fingerprint: string } | null>(null);

  const amountPesewas =
    customAmount.trim() !== ""
      ? parseGhsToPesewas(customAmount)
      : preset;
  const amountInRange =
    amountPesewas !== null &&
    amountPesewas >= MIN_PESEWAS &&
    amountPesewas <= MAX_PESEWAS;

  function pickPreset(pesewas: number) {
    setPreset(pesewas);
    setCustomAmount("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || redirecting || paused || pausedNow) return;
    setError(null);
    setNotOpenYet(false);

    const localErrors: ApiFieldError[] = [];
    if (amountPesewas === null) {
      localErrors.push({
        field: "amount",
        message: "Choose an amount, or enter one with at most 2 decimal places.",
      });
    } else if (amountPesewas < MIN_PESEWAS) {
      localErrors.push({
        field: "amount",
        message: `The minimum contribution is ${formatGhs(MIN_PESEWAS)}.`,
      });
    } else if (amountPesewas > MAX_PESEWAS) {
      localErrors.push({
        field: "amount",
        message: `The maximum contribution is ${formatGhs(MAX_PESEWAS)}.`,
      });
    }
    if (name.trim() === "") {
      localErrors.push({ field: "name", message: "Enter your name." });
    }
    if (!isValidGhanaPhone(phone)) {
      localErrors.push({
        field: "phone",
        message:
          "Enter a Ghana phone number, e.g. 024 123 4567 or +233 24 123 4567.",
      });
    }
    if (!isValidEmail(email.trim())) {
      localErrors.push({
        field: "email",
        message: "Enter a valid email address for your receipt.",
      });
    }
    if (localErrors.length > 0) {
      setFieldErrors(localErrors);
      return;
    }
    setFieldErrors([]);

    const payload = {
      amountPesewas: amountPesewas as number,
      name: name.trim(),
      phone: normalizeGhanaPhone(phone),
      email: email.trim(),
      anonymous,
      ...(message.trim() ? { message: message.trim() } : {}),
    };
    const fingerprint = JSON.stringify(payload);
    if (!attemptRef.current || attemptRef.current.fingerprint !== fingerprint) {
      attemptRef.current = { key: crypto.randomUUID(), fingerprint };
    }

    setBusy(true);
    let handingOff = false;
    try {
      // Through our own route handler, which attaches the signed-in
      // contributor's token server-side when there is one. Guests go
      // through unchanged; the token never reaches browser JS.
      const response = await fetch(
        `/api/campaigns/${encodeURIComponent(slug)}/contributions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": attemptRef.current.key,
          },
          body: fingerprint,
        },
      );

      if (response.status === 201 || response.ok) {
        const data = (await response
          .json()
          .catch(() => null)) as CreateContributionResponse | null;
        if (data?.authorizationUrl) {
          if (contributor && data.linkedToAccount === false) {
            // Warn first; the interstitial below offers the same
            // payment link as an explicit continue. Guests (and
            // responses without the flag) redirect as before.
            setUnlinked({
              authorizationUrl: data.authorizationUrl,
              reference: data.reference ?? null,
            });
            return;
          }
          // Hand off to Paystack checkout. Keep the button disabled:
          // busy stays true through the redirect.
          handingOff = true;
          setRedirecting(true);
          window.location.assign(data.authorizationUrl);
          return;
        }
        setError(
          "Your contribution was started but the payment page could not be opened. Please try again.",
        );
        return;
      }

      const body = await response.json().catch(() => null);
      const parsed = parseApiError(
        body,
        "Your contribution could not be started. Please try again.",
      );
      if (
        parsed.code === "PAYMENT_INIT_FAILED" ||
        parsed.code === "IDEMPOTENCY_KEY_CONFLICT"
      ) {
        // Terminal for this key: the attempt it names failed to
        // start, or the key is bound to different details. Keeping
        // it would replay the same error forever, so the next
        // submit mints a fresh key even if nothing was edited.
        attemptRef.current = null;
      }
      if (response.status === 503 && parsed.code === "payments_not_configured") {
        setNotOpenYet(true);
        return;
      }
      if (response.status === 503 && parsed.code === "contributions_paused") {
        setPausedNow(true);
        return;
      }
      const mapped = parsed.fieldErrors.map((e) => ({
        field: FIELD_MAP[e.field] ?? e.field,
        message: e.message,
      }));
      setFieldErrors(mapped);
      if (mapped.length === 0) setError(parsed.message);
    } catch {
      // Network failure: the request may or may not have landed. The
      // kept Idempotency-Key makes a retry of the same details safe.
      setError(
        "We could not reach the payment service. Check your connection and try again; retrying with the same details will not charge you twice.",
      );
    } finally {
      // On hand-off the button stays disabled until the browser leaves.
      if (!handingOff) setBusy(false);
    }
  }

  function fieldProps(field: string) {
    const invalid = fieldErrors.some((e) => e.field === field);
    return {
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? `error-${field}` : undefined,
    };
  }

  function fieldErrorList(field: string) {
    const errors = fieldErrors.filter((e) => e.field === field);
    if (errors.length === 0) return null;
    return (
      <ul id={`error-${field}`} role="alert" className="mt-1.5 text-sm font-medium text-red">
        {errors.map((e, i) => (
          <li key={i}>{e.message}</li>
        ))}
      </ul>
    );
  }

  const otherErrors = fieldErrors.filter(
    (e) => !Object.values(FIELD_MAP).includes(e.field),
  );

  const isPaused = paused || pausedNow;

  if (unlinked) {
    return (
      <div className="mt-6" role="alert">
        <div className="rounded-2xl border border-accent-line bg-accent-bg px-5 py-4 text-sm leading-6 text-ink">
          <p className="font-semibold">
            This contribution could not be linked to your account.
          </p>
          <p className="mt-2">
            You are signed in, but this payment will go through as a
            guest contribution, so it will not count toward your
            totals, badges or leaderboard place automatically. You can
            still claim it afterwards in your personal space with the
            payment reference
            {unlinked.reference ? (
              <>
                {" "}
                <span className="font-mono font-semibold">
                  {unlinked.reference}
                </span>
              </>
            ) : null}{" "}
            and the phone number you entered. No money has been taken
            yet.
          </p>
        </div>
        <button
          type="button"
          disabled={redirecting}
          onClick={() => {
            setRedirecting(true);
            window.location.assign(unlinked.authorizationUrl);
          }}
          className={`${primaryButtonClassName} mt-6 w-full sm:w-auto`}
        >
          {redirecting ? "Taking you to payment…" : "Continue to payment"}
        </button>
        <p className="mt-3 text-sm leading-6 text-muted">
          Or go back and try again later if you would rather it counted
          toward your account straight away.
        </p>
      </div>
    );
  }

  const hiddenOptionErrors = fieldErrors.some(
    (e) => e.field === "message" || e.field === "anonymous",
  );

  return (
    <form onSubmit={submit} noValidate>
      {isPaused ? (
        <div className="mb-5">
          <PausedBanner />
        </div>
      ) : null}
      <fieldset disabled={isPaused} className="min-w-0">
        <fieldset>
          <legend className={labelClassName}>Choose an amount</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PRESET_PESEWAS.map((pesewas) => {
              const selected = customAmount.trim() === "" && preset === pesewas;
              return (
                <button
                  key={pesewas}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => pickPreset(pesewas)}
                  className={`min-h-12 rounded-full border px-2 py-2.5 text-base font-semibold transition ${
                    selected
                      ? "border-accent bg-accent text-on-accent shadow-card"
                      : "border-line-strong bg-cream text-ink hover:border-accent hover:bg-accent-bg"
                  }`}
                >
                  {formatGhs(pesewas).replace(/\.00$/, "")}
                </button>
              );
            })}
            <input
              id="custom-amount"
              {...fieldProps("amount")}
              type="text"
              inputMode="decimal"
              enterKeyHint="next"
              aria-label="Other amount in cedis"
              placeholder="Other"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className={`${inputClassName} min-w-0 rounded-full px-3 text-center font-semibold`}
            />
          </div>
          {fieldErrorList("amount")}
        </fieldset>

        {amountInRange && amountPesewas !== null ? (
          <p className="mt-3 text-sm text-ink-soft">
            Total{" "}
            <span className="font-semibold text-ink">
              {formatGhs(chargedPesewas(amountPesewas))}
            </span>{" "}
            <span className="text-muted">
              including {formatGhs(processingPesewas(amountPesewas))} processing
            </span>
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-5">
          {contributor ? (
            <p className="text-[15px] text-ink-soft">
              Giving as{" "}
              <span className="font-semibold text-ink">
                {contributor.displayName}
              </span>
            </p>
          ) : (
            <>
              <div>
                <label htmlFor="contributor-name" className={labelClassName}>
                  Your name
                </label>
                <input
                  id="contributor-name"
                  {...fieldProps("name")}
                  type="text"
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`${inputClassName} mt-1.5`}
                />
                {fieldErrorList("name")}
              </div>
              <div>
                <label htmlFor="contributor-email" className={labelClassName}>
                  Email for your receipt
                </label>
                <input
                  id="contributor-email"
                  {...fieldProps("email")}
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputClassName} mt-1.5`}
                />
                {fieldErrorList("email")}
              </div>
            </>
          )}

          <div>
            <label htmlFor="contributor-phone" className={labelClassName}>
              Mobile money number
            </label>
            <input
              id="contributor-phone"
              {...fieldProps("phone")}
              type="tel"
              autoComplete="tel"
              enterKeyHint="done"
              required
              placeholder="024 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`${inputClassName} mt-1.5`}
            />
            {fieldErrorList("phone")}
            {contributor ? fieldErrorList("email") : null}
            {contributor ? fieldErrorList("name") : null}
          </div>
        </div>

        <details open={hiddenOptionErrors || undefined} className="mt-2">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold text-ink-soft underline underline-offset-4 [&::-webkit-details-marker]:hidden">
            More options
          </summary>
          <div className="mt-2 flex flex-col gap-5">
            <div>
              <label
                htmlFor="contributor-message"
                className={labelClassName}
              >
                Message <span className="font-normal text-muted">(optional)</span>
              </label>
              <textarea
                id="contributor-message"
                {...fieldProps("message")}
                rows={2}
                maxLength={500}
                placeholder="A few words of encouragement"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`${inputClassName} mt-1.5`}
              />
              {fieldErrorList("message")}
            </div>
            <div>
              <label className="flex min-h-11 items-center gap-3">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-ink"
                />
                <span className="text-[15px] font-medium">
                  Give anonymously
                </span>
              </label>
              {fieldErrorList("anonymous")}
            </div>
          </div>
        </details>

        {notOpenYet ? (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-accent-line bg-accent-bg px-4 py-3 text-sm leading-6 text-ink"
          >
            Contributions are not open yet. Payments are still being set up
            for this page, so no money has been taken. Please check back
            soon.
          </div>
        ) : null}

        {error || otherErrors.length > 0 ? (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-red/20 bg-red-bg px-4 py-3 text-sm font-medium text-red"
          >
            {error ? <p>{error}</p> : null}
            {otherErrors.map((e, i) => (
              <p key={i}>
                {e.field}: {e.message}
              </p>
            ))}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={busy || isPaused || !paymentsOpen}
          className={`${primaryButtonClassName} mt-6 w-full`}
        >
          {isPaused
            ? "Contributions paused"
            : redirecting
              ? "Taking you to payment…"
              : busy
                ? "Starting payment…"
                : amountInRange && amountPesewas !== null
                  ? `Contribute ${formatGhs(amountPesewas)}`
                  : "Contribute"}
        </button>
        <p className="mt-4 text-center text-[13px] leading-5 text-muted">
          Secure payment by mobile money or card. By contributing you agree
          to our{" "}
          <Link href="/terms" className="underline underline-offset-4">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/refund-policy" className="underline underline-offset-4">
            Refund Policy
          </Link>
          .
        </p>
      </fieldset>
    </form>
  );
}
