"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { avatarSrc, parseApiError } from "@/lib/api";
import { initials } from "@/lib/format";
import type { ApiFieldError, User } from "@/lib/types";
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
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
      <div className="flex flex-col gap-4 sm:gap-5">
        <div>
          <label htmlFor="profile-display-name" className={labelClassName}>
            Display name
          </label>
          <input
            id="profile-display-name"
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            required
            maxLength={100}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          <FieldErrors errors={fieldErrors} field="displayName" />
        </div>
        <div>
          <label htmlFor="profile-username" className={labelClassName}>
            Username
          </label>
          <input
            id="profile-username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            required
            maxLength={30}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          <p className="mt-1.5 text-sm text-muted">
            Your public profile lives at /u/{username.trim() || "username"}.
            Lowercase letters, numbers and underscores, 3 to 30 characters.
          </p>
          <FieldErrors errors={fieldErrors} field="username" />
        </div>
        <div>
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={leaderboardOptOut}
              onChange={(e) => setLeaderboardOptOut(e.target.checked)}
              className="mt-0.5 h-6 w-6 shrink-0 accent-ink sm:mt-1 sm:h-4 sm:w-4"
            />
            <span className="text-sm leading-6">
              <span className="font-medium">Hide me from leaderboards</span>
              <span className="block text-muted">
                By default your display name, avatar and total given appear
                on the global and campaign leaderboards, and your total and
                badges show on your public profile. Turn this on to hide
                yourself from leaderboards and hide your total and badges
                on your profile. Your name and avatar stay visible on your
                profile page.
              </span>
            </span>
          </label>
          <FieldErrors errors={fieldErrors} field="leaderboardOptOut" />
        </div>
      </div>
      {success ? <Notice kind="success">Profile saved.</Notice> : null}
      {error ? <Notice kind="error">{error}</Notice> : null}
      <button
        type="submit"
        disabled={busy}
        className={`${primaryButtonClassName} mt-5 min-h-[52px] w-full text-base sm:mt-6 sm:min-h-12 sm:w-auto sm:text-[15px]`}
      >
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

/** Avatar upload with client preview and type/size validation. */
export function AvatarUpload({ user }: { user: User }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function pick(picked: File | null) {
    setError(null);
    setSuccess(false);
    setFile(null);
    setPreview(null);
    if (!picked) return;
    if (!AVATAR_TYPES.includes(picked.type)) {
      setError("Choose a JPEG, PNG or WebP image.");
      return;
    }
    if (picked.size > AVATAR_MAX_BYTES) {
      setError("That image is over 2 MB. Choose a smaller one.");
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!file) return;
    setError(null);
    setSuccess(false);
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/users/me/avatar", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(body, "");
        setError(
          response.status >= 500
            ? UNAVAILABLE
            : parsed.fieldErrors[0]?.message ||
                parsed.message ||
                "Your avatar could not be uploaded. Please try again.",
        );
        return;
      }
      setSuccess(true);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch {
      setError(UNAVAILABLE);
    } finally {
      setBusy(false);
    }
  }

  async function removeAvatar() {
    setError(null);
    setSuccess(false);
    setRemoved(false);
    setDeleting(true);
    try {
      const response = await fetch("/api/users/me/avatar", {
        method: "DELETE",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(body, "");
        setError(
          response.status >= 500
            ? UNAVAILABLE
            : parsed.message ||
                "Your avatar could not be removed. Please try again.",
        );
        return;
      }
      setRemoved(true);
      setFile(null);
      setPreview(null);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch {
      setError(UNAVAILABLE);
    } finally {
      setDeleting(false);
    }
  }

  const currentSrc = preview ?? avatarSrc(user.avatarUrl);

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex items-start gap-4">
        {currentSrc ? (
          // Plain img: preview is a blob URL, saved avatars live on the
          // API origin; neither fits next/image remote config.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentSrc}
            alt=""
            className="h-16 w-16 shrink-0 rounded-full object-cover sm:h-20 sm:w-20"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink-fixed text-xl sm:h-20 sm:w-20 sm:text-2xl font-semibold text-cream-fixed ring-2 ring-accent-line"
          >
            {initials(user.displayName)}
          </span>
        )}
        <div>
          <label htmlFor="avatar-file" className={labelClassName}>
            Profile photo
          </label>
          <input
            ref={inputRef}
            id="avatar-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => pick(e.target.files?.[0] ?? null)}
            className="mt-1.5 block w-full min-w-0 text-sm text-ink-soft file:mr-3 file:min-h-11 file:rounded-full file:border file:border-line-strong file:bg-paper file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-ink"
          />
          <p className="mt-1.5 text-sm text-muted">
            JPEG, PNG or WebP, up to 2 MB. Shown next to your name on
            leaderboards.
          </p>
        </div>
      </div>
      {success ? <Notice kind="success">Avatar updated.</Notice> : null}
      {removed ? <Notice kind="success">Avatar removed.</Notice> : null}
      {error ? <Notice kind="error">{error}</Notice> : null}
      <div className="mt-5 flex flex-wrap gap-2.5 sm:gap-3">
        <button
          type="submit"
          disabled={busy || deleting || !file}
          className={`${secondaryButtonClassName} flex-1 sm:flex-none`}
        >
          {busy ? "Uploading…" : "Upload avatar"}
        </button>
        {user.avatarUrl && !preview ? (
          <button
            type="button"
            disabled={busy || deleting}
            onClick={removeAvatar}
            className={`${secondaryButtonClassName} flex-1 sm:flex-none`}
          >
            {deleting ? "Removing…" : "Remove avatar"}
          </button>
        ) : null}
      </div>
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
      <div className="flex flex-col gap-4 sm:gap-5">
        <div>
          <label htmlFor="current-password" className={labelClassName}>
            Current password
          </label>
          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          <FieldErrors errors={fieldErrors} field="currentPassword" />
        </div>
        <div>
          <label htmlFor="new-password" className={labelClassName}>
            New password
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          <FieldErrors errors={fieldErrors} field="newPassword" />
        </div>
        <div>
          <label htmlFor="confirm-password" className={labelClassName}>
            Confirm new password
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          <FieldErrors errors={fieldErrors} field="confirmPassword" />
        </div>
      </div>
      {success ? <Notice kind="success">Password changed.</Notice> : null}
      {error ? <Notice kind="error">{error}</Notice> : null}
      <button
        type="submit"
        disabled={busy}
        className={`${secondaryButtonClassName} mt-5 min-h-[52px] w-full text-base sm:mt-6 sm:min-h-12 sm:w-auto sm:text-[15px]`}
      >
        {busy ? "Changing…" : "Change password"}
      </button>
    </form>
  );
}
