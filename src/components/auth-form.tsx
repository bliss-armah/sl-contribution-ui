"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { parseApiError } from "@/lib/api";
import type { ApiFieldError } from "@/lib/types";
import { Eye, EyeOff } from "lucide-react";
import { StarMark } from "./brand";
import { inputClassName, labelClassName, primaryButtonClassName } from "./ui";

/**
 * Login/register form. Error copy never reveals whether an email is
 * registered: credential failures get one generic message, and only
 * field-level validation (e.g. password too short) is shown per field.
 */
export function AuthForm({
  mode,
  nextPath,
}: {
  mode: "login" | "register";
  nextPath: string;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldError[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isRegister = mode === "register";

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setFieldErrors([]);
    setBusy(true);
    try {
      const response = await fetch(
        isRegister ? "/api/users/register" : "/api/users/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isRegister
              ? { email: email.trim(), password, displayName: displayName.trim() }
              : { email: email.trim(), password },
          ),
        },
      );
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(body, "");
        setFieldErrors(parsed.fieldErrors);
        if (parsed.fieldErrors.length === 0) {
          if (response.status === 429) {
            setError("Too many attempts. Please wait a bit and try again.");
          } else if (response.status >= 500) {
            setError(
              "The service is unavailable right now. Please try again shortly.",
            );
          } else if (isRegister) {
            setError(
              "We could not create your account with those details. If you already have an account, log in instead.",
            );
          } else {
            setError("Email or password is incorrect. Please try again.");
          }
        }
        return;
      }
      router.push(nextPath);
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

  const otherErrors = fieldErrors.filter(
    (e) => !["displayName", "email", "password"].includes(e.field),
  );

  return (
    <div className="mx-auto w-full max-w-md rounded-[1.75rem] bg-paper p-6 shadow-lift sm:rounded-[2rem] sm:p-9">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink-fixed sm:h-12 sm:w-12 text-cream-fixed">
        <StarMark className="h-5 w-5 sm:h-6 sm:w-6" />
      </span>
      <h1 className="mt-4 text-[28px] font-semibold sm:mt-5 sm:text-[32px] tracking-[-0.02em]">
        {isRegister ? "Create your account" : "Log in"}
      </h1>
      <p className="mt-2 text-[15px] leading-6 text-ink-soft sm:mt-3 sm:text-base sm:leading-7">
        {isRegister
          ? "Track your contributions, collect badges and appear on the leaderboard. Contributing never needs an account."
          : "Welcome back. Log in to see your contributions and badges."}
      </p>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-4 sm:mt-8 sm:gap-5" noValidate>
        {isRegister ? (
          <div>
            <label htmlFor="display-name" className={labelClassName}>
              Display name
            </label>
            <input
              id="display-name"
              type="text"
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="next"
              placeholder="Your name"
              required
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={`${inputClassName} mt-1.5`}
            />
            <p className="mt-1.5 text-sm text-muted">
              This is the name shown on leaderboards. You can hide yourself
              from leaderboards later in your profile.
            </p>
            {fieldErrorList("displayName")}
          </div>
        ) : null}
        <div>
          <label htmlFor="email" className={labelClassName}>
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          {fieldErrorList("email")}
        </div>
        <div>
          <label htmlFor="password" className={labelClassName}>
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder={isRegister ? "At least 8 characters" : "Your password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClassName} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft transition-colors hover:text-ink"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="h-5 w-5" />
              ) : (
                <Eye aria-hidden="true" className="h-5 w-5" />
              )}
            </button>
          </div>
          {fieldErrorList("password")}
        </div>
        {error || otherErrors.length > 0 ? (
          <div
            role="alert"
            className="rounded-2xl border border-red/20 bg-red-bg px-4 py-3 text-sm font-medium text-red"
          >
            {error ? <p>{error}</p> : null}
            {otherErrors.map((e, i) => (
              <p key={i}>{e.message}</p>
            ))}
          </div>
        ) : null}
        <button type="submit" disabled={busy} className={`${primaryButtonClassName} mt-1 min-h-[52px] w-full text-base sm:mt-0 sm:h-12 sm:text-[15px]`}>
          {busy
            ? isRegister
              ? "Creating account…"
              : "Logging in…"
            : isRegister
              ? "Create account"
              : "Log in"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-ink-soft sm:mt-6 sm:text-left">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="inline-block py-1 font-semibold text-accent-deep underline underline-offset-4">
              Log in
            </Link>
          </>
        ) : (
          <>
            New to Star Legends?{" "}
            <Link
              href="/register"
              className="inline-block py-1 font-semibold text-accent-deep underline underline-offset-4"
            >
              Create an account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
