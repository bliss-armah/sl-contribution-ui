"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { parseApiError } from "@/lib/api";
import type { ApiFieldError } from "@/lib/types";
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
      <ul className="mt-1.5 text-sm text-red-700 dark:text-red-400">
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
    <div className="mx-auto w-full max-w-sm">
      <h1 className="text-2xl font-semibold tracking-tight">
        {isRegister ? "Create your account" : "Log in"}
      </h1>
      <p className="mt-3 text-base leading-7 text-zinc-600 dark:text-zinc-400">
        {isRegister
          ? "Track your contributions, collect badges and appear on the leaderboard. Contributing never needs an account."
          : "Welcome back. Log in to see your contributions and badges."}
      </p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-5" noValidate>
        {isRegister ? (
          <div>
            <label htmlFor="display-name" className={labelClassName}>
              Display name
            </label>
            <input
              id="display-name"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={`${inputClassName} mt-1.5`}
            />
            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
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
          <input
            id="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          {fieldErrorList("password")}
        </div>
        {error || otherErrors.length > 0 ? (
          <div
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800 dark:bg-red-950 dark:text-red-300"
          >
            {error ? <p>{error}</p> : null}
            {otherErrors.map((e, i) => (
              <p key={i}>{e.message}</p>
            ))}
          </div>
        ) : null}
        <button type="submit" disabled={busy} className={primaryButtonClassName}>
          {busy
            ? isRegister
              ? "Creating account…"
              : "Logging in…"
            : isRegister
              ? "Create account"
              : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-medium underline underline-offset-4">
              Log in
            </Link>
          </>
        ) : (
          <>
            New to Star Legends?{" "}
            <Link
              href="/register"
              className="font-medium underline underline-offset-4"
            >
              Create an account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
