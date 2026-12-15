"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { parseApiError } from "@/lib/api";
import type { ApiFieldError, User } from "@/lib/types";
import { HintRow } from "./hint-row";
import { PasswordInput } from "./password-input";
import {
  inkButtonClassName,
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from "./ui";

function FieldErrors({
  errors,
  field,
}: {
  errors: ApiFieldError[];
  field: string;
}) {
  const matching = errors.filter((e) => e.field === field);
  if (matching.length === 0) return null;
  return (
    <ul className="mt-1.5 text-sm text-red">
      {matching.map((e, i) => (
        <li key={i}>{e.message}</li>
      ))}
    </ul>
  );
}

function Notice({
  kind,
  children,
}: {
  kind: "error" | "success";
  children: string;
}) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={
        kind === "error"
          ? "mt-5 rounded-xl bg-red-bg px-3 py-2.5 text-sm text-red"
          : "mt-5 rounded-xl bg-green-bg px-3 py-2.5 text-sm text-green"
      }
    >
      {children}
    </p>
  );
}

const UNAVAILABLE =
  "The service is unavailable right now. Please try again shortly.";

/** Edit display name, username and leaderboard visibility. */
export function ProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [leaderboardOptOut, setLeaderboardOptOut] = useState(
    user.leaderboardOptOut,
  );
  const [fieldErrors, setFieldErrors] = useState<ApiFieldError[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const localErrors: ApiFieldError[] = [];
    if (displayName.trim() === "") {
      localErrors.push({ field: "displayName", message: "Enter a display name." });
    }
    // Matches the API rule exactly: ^[a-z0-9_]{3,30}$
    if (!/^[a-z0-9_]{3,30}$/.test(username.trim())) {
      localErrors.push({
        field: "username",
        message:
          "Use 3 to 30 characters: lowercase letters, numbers and underscores only.",
      });
    }
    if (localErrors.length > 0) {
      setFieldErrors(localErrors);
      return;
    }
    setFieldErrors([]);
    setBusy(true);
    try {
      const response = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          username: username.trim(),
          leaderboardOptOut,
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(body, "");
        setFieldErrors(parsed.fieldErrors);
        if (parsed.fieldErrors.length === 0) {
          setError(
            response.status >= 500
              ? UNAVAILABLE
              : parsed.message ||
                  "Your profile could not be saved. Please try again.",
          );
        }
        return;
      }
      setSuccess(true);
      router.refresh();
    } catch {
      setError(UNAVAILABLE);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex flex-col gap-5">
        <div>
          <label htmlFor="profile-display-name" className={labelClassName}>
            Display name
          </label>
          <input
            id="profile-display-name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          <FieldErrors errors={fieldErrors} field="displayName" />
        </div>
        <div>
          <HintRow
            label="About usernames"
            hint={`Your public profile lives at /u/${username.trim() || "username"}. Use lowercase letters, numbers and underscores, 3 to 30 characters.`}
          >
            <label htmlFor="profile-username" className={labelClassName}>
              Username
            </label>
          </HintRow>
          <input
            id="profile-username"
            type="text"
            autoComplete="username"
            required
            maxLength={30}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          <FieldErrors errors={fieldErrors} field="username" />
        </div>
        <div>
          <HintRow
            label="About leaderboard visibility"
            hint="By default your display name, avatar and total given appear on the global and campaign leaderboards, and your total and badges show on your public profile. Turn this on to hide yourself from leaderboards and hide your total and badges on your profile. Your name and avatar stay visible on your profile page."
          >
            <label className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                checked={leaderboardOptOut}
                onChange={(e) => setLeaderboardOptOut(e.target.checked)}
                className="h-5 w-5 shrink-0 accent-ink"
              />
              <span className="text-[15px] font-medium">
                Hide me from leaderboards
              </span>
            </label>
          </HintRow>
          <FieldErrors errors={fieldErrors} field="leaderboardOptOut" />
        </div>
      </div>
      {success ? <Notice kind="success">Profile saved.</Notice> : null}
      {error ? <Notice kind="error">{error}</Notice> : null}
      <button
        type="submit"
        disabled={busy}
        className={`${primaryButtonClassName} mt-6`}
      >
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

/** Change password. */
export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldError[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const localErrors: ApiFieldError[] = [];
    if (currentPassword === "") {
      localErrors.push({
        field: "currentPassword",
        message: "Enter your current password.",
      });
    }
    if (newPassword === "") {
      localErrors.push({
        field: "newPassword",
        message: "Enter a new password.",
      });
    } else if (newPassword !== confirmPassword) {
      localErrors.push({
        field: "confirmPassword",
        message: "The new passwords do not match.",
      });
    }
    if (localErrors.length > 0) {
      setFieldErrors(localErrors);
      return;
    }
    setFieldErrors([]);
    setBusy(true);
    try {
      const response = await fetch("/api/users/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(body, "");
        setFieldErrors(parsed.fieldErrors);
        if (parsed.fieldErrors.length === 0) {
          setError(
            response.status >= 500
              ? UNAVAILABLE
              : "Your password could not be changed. Check your current password and try again.",
          );
        }
        return;
      }
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError(UNAVAILABLE);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex flex-col gap-5">
        <div>
          <label htmlFor="current-password" className={labelClassName}>
            Current password
          </label>
          <PasswordInput
            id="current-password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <FieldErrors errors={fieldErrors} field="currentPassword" />
        </div>
        <div>
          <label htmlFor="new-password" className={labelClassName}>
            New password
          </label>
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <FieldErrors errors={fieldErrors} field="newPassword" />
        </div>
        <div>
          <label htmlFor="confirm-password" className={labelClassName}>
            Confirm new password
          </label>
          <PasswordInput
            id="confirm-password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <FieldErrors errors={fieldErrors} field="confirmPassword" />
        </div>
      </div>
      {success ? <Notice kind="success">Password changed.</Notice> : null}
      {error ? <Notice kind="error">{error}</Notice> : null}
      <button
        type="submit"
        disabled={busy}
        className={`${inkButtonClassName} mt-6`}
      >
        {busy ? "Changing…" : "Change password"}
      </button>
    </form>
  );
}
