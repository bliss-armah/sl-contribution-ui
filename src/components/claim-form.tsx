"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { parseApiError } from "@/lib/api";
import { isValidGhanaPhone, normalizeGhanaPhone } from "@/lib/format";
import type { ApiFieldError } from "@/lib/types";
import { inputClassName, labelClassName, inkButtonClassName } from "./ui";

/**
 * Claim a guest contribution into this account by matching the payment
 * reference and the phone number used for it.
 */
export function ClaimForm() {
  const router = useRouter();
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldError[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const localErrors: ApiFieldError[] = [];
    if (reference.trim() === "") {
      localErrors.push({
        field: "reference",
        message: "Enter the reference from your receipt.",
      });
    }
    if (!isValidGhanaPhone(phone)) {
      localErrors.push({
        field: "phone",
        message: "Enter the Ghana phone number you contributed with.",
      });
    }
    if (localErrors.length > 0) {
      setFieldErrors(localErrors);
      return;
    }
    setFieldErrors([]);
    setBusy(true);
    try {
      const response = await fetch("/api/users/me/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: reference.trim(),
          phone: normalizeGhanaPhone(phone),
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(body, "");
        setFieldErrors(parsed.fieldErrors);
        if (parsed.fieldErrors.length === 0) {
          setError(
            response.status >= 500
              ? "The service is unavailable right now. Please try again shortly."
              : "We could not claim that contribution. Check the reference and phone number match your receipt, then try again.",
          );
        }
        return;
      }
      setSuccess(true);
      setReference("");
      setPhone("");
      router.refresh();
    } catch {
      setError("The service is unavailable right now. Please try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  function fieldErrorList(field: string) {
    const errors = fieldErrors.filter((e) => e.field === field);
    if (errors.length === 0) return null;
    return (
      <ul className="mt-1.5 text-sm text-red">
        {errors.map((e, i) => (
          <li key={i}>{e.message}</li>
        ))}
      </ul>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <div>
          <label htmlFor="claim-reference" className={labelClassName}>
            Contribution reference
          </label>
          <input
            id="claim-reference"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            required
            placeholder="e.g. SL-123456"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          {fieldErrorList("reference")}
        </div>
        <div>
          <label htmlFor="claim-phone" className={labelClassName}>
            Phone number used
          </label>
          <input
            id="claim-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            enterKeyHint="go"
            required
            placeholder="024 123 4567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          {fieldErrorList("phone")}
        </div>
      </div>
      {success ? (
        <p
          role="status"
          className="mt-5 rounded-xl bg-green-bg px-3 py-2.5 text-sm text-green"
        >
          Contribution claimed. It now counts toward your totals and badges.
        </p>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-red-bg px-3 py-2.5 text-sm text-red"
        >
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className={`${inkButtonClassName} mt-5 min-h-[52px] w-full text-base sm:h-12 sm:w-auto sm:text-[15px]`}
      >
        {busy ? "Claiming…" : "Claim contribution"}
      </button>
    </form>
  );
}
