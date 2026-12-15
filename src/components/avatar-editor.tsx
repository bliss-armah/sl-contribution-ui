"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";
import { parseApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { Avatar } from "./avatar";
import {
  inkButtonClassName,
  secondaryButtonClassName,
} from "./ui";

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const UNAVAILABLE =
  "The service is unavailable right now. Please try again shortly.";

function subscribeNoop() {
  return () => {};
}

export function AvatarEditor({ user }: { user: User }) {
  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const working = busy || deleting;

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function reset() {
    setFile(null);
    setPreview(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function close() {
    if (working) return;
    setOpen(false);
    reset();
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !working) {
        setOpen(false);
        setFile(null);
        setPreview(null);
        setError(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, working]);

  function pick(picked: File | null) {
    setError(null);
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
                "Your photo could not be uploaded. Please try again.",
        );
        return;
      }
      setOpen(false);
      reset();
      router.refresh();
      triggerRef.current?.focus();
    } catch {
      setError(UNAVAILABLE);
    } finally {
      setBusy(false);
    }
  }

  async function removeAvatar() {
    setError(null);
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
                "Your photo could not be removed. Please try again.",
        );
        return;
      }
      setOpen(false);
      reset();
      router.refresh();
      triggerRef.current?.focus();
    } catch {
      setError(UNAVAILABLE);
    } finally {
      setDeleting(false);
    }
  }

  const dialog = open ? (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="presentation"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-dialog-title"
        className="w-full max-w-sm rounded-[2rem] bg-paper p-6 text-ink shadow-lift pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="avatar-dialog-title"
            className="text-xl font-semibold tracking-tight"
          >
            Profile photo
          </h2>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close"
            onClick={close}
            disabled={working}
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-sand hover:text-ink disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={submit} noValidate className="mt-4">
          <div className="flex justify-center">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt="Selected photo preview"
                className="h-32 w-32 rounded-full object-cover ring-2 ring-accent-line"
              />
            ) : (
              <Avatar
                displayName={user.displayName}
                avatarUrl={user.avatarUrl}
                size="2xl"
              />
            )}
          </div>
          <p className="mt-4 text-center text-sm text-muted">
            JPEG, PNG or WebP, up to 2 MB.
          </p>
          <input
            ref={inputRef}
            id="avatar-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Choose a photo"
            onChange={(e) => pick(e.target.files?.[0] ?? null)}
            className="sr-only"
          />
          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-red-bg px-3 py-2.5 text-sm text-red"
            >
              {error}
            </p>
          ) : null}
          <div className="mt-5 flex flex-col gap-3">
            {file ? (
              <button
                type="submit"
                disabled={working}
                className={`${inkButtonClassName} w-full`}
              >
                {busy ? "Saving…" : "Save photo"}
              </button>
            ) : null}
            <button
              type="button"
              disabled={working}
              onClick={() => inputRef.current?.click()}
              className={`${file ? secondaryButtonClassName : inkButtonClassName} w-full ${file ? "border border-line-strong" : ""}`}
            >
              {file ? "Choose a different photo" : "Choose photo"}
            </button>
            {user.avatarUrl && !file ? (
              <button
                type="button"
                disabled={working}
                onClick={removeAvatar}
                className={`${secondaryButtonClassName} w-full border border-line-strong`}
              >
                {deleting ? "Removing…" : "Remove photo"}
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Change profile photo"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="group relative shrink-0 rounded-full"
      >
        <Avatar
          displayName={user.displayName}
          avatarUrl={user.avatarUrl}
          size="lg"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-cream text-ink shadow-card ring-1 ring-line-strong transition-colors group-hover:bg-sand"
        >
          <Pencil className="h-4 w-4" />
        </span>
      </button>
      {mounted && dialog ? createPortal(dialog, document.body) : null}
    </>
  );
}
