"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from "./ui";
import { parseApiError } from "@/lib/api";
import { parseGhsToPesewas } from "@/lib/format";
import type { ApiFieldError } from "@/lib/types";

const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  story: "Story",
  targetAmountPesewas: "Target amount",
  deadline: "Deadline",
  category: "Category",
  photoUrl: "Photo URL",
  status: "Status",
};

export function NewCampaignForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [target, setTarget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [category, setCategory] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [status, setStatus] = useState<"draft" | "active">("draft");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ApiFieldError[]>([]);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setFieldErrors([]);

    const localErrors: ApiFieldError[] = [];
    if (title.trim().length < 3 || title.trim().length > 120) {
      localErrors.push({
        field: "title",
        message: "Title must be between 3 and 120 characters.",
      });
    }
    if (story.trim().length < 20) {
      localErrors.push({
        field: "story",
        message: "Story must be at least 20 characters.",
      });
    }
    const targetAmountPesewas = parseGhsToPesewas(target);
    if (targetAmountPesewas === null) {
      localErrors.push({
        field: "targetAmountPesewas",
        message: "Enter a target above GH₵0.00 with at most 2 decimal places.",
      });
    }
    const deadlineDate = deadline ? new Date(deadline) : null;
    if (!deadlineDate || Number.isNaN(deadlineDate.getTime())) {
      localErrors.push({ field: "deadline", message: "Choose a deadline." });
    } else if (deadlineDate.getTime() <= Date.now()) {
      localErrors.push({
        field: "deadline",
        message: "Deadline must be in the future.",
      });
    }
    if (localErrors.length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/admin/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          story: story.trim(),
          targetAmountPesewas,
          deadline: deadlineDate!.toISOString(),
          status,
          ...(category.trim() ? { category: category.trim() } : {}),
          ...(photoUrl.trim() ? { photoUrl: photoUrl.trim() } : {}),
        }),
      });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const parsed = parseApiError(
          body,
          "Could not create the contribution. Please try again.",
        );
        setError(parsed.fieldErrors.length > 0 ? null : parsed.message);
        setFieldErrors(parsed.fieldErrors);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("The service is unavailable right now. Please try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  function errorsFor(field: string) {
    return fieldErrors.filter((e) => e.field === field);
  }

  function fieldErrorList(field: string) {
    const errors = errorsFor(field);
    if (errors.length === 0) return null;
    return (
      <ul className="mt-1.5 text-sm text-red-700 dark:text-red-400">
        {errors.map((e, i) => (
          <li key={i}>{e.message}</li>
        ))}
      </ul>
    );
  }

  const otherErrors = fieldErrors.filter((e) => !(e.field in FIELD_LABELS));

  return (
    <form onSubmit={submit} className="mt-8 flex flex-col gap-5" noValidate>
      <div>
        <label htmlFor="title" className={labelClassName}>
          Title
        </label>
        <input
          id="title"
          type="text"
          required
          minLength={3}
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`${inputClassName} mt-1.5`}
        />
        {fieldErrorList("title")}
      </div>

      <div>
        <label htmlFor="story" className={labelClassName}>
          Story
        </label>
        <textarea
          id="story"
          required
          minLength={20}
          rows={6}
          value={story}
          onChange={(e) => setStory(e.target.value)}
          className={`${inputClassName} mt-1.5`}
        />
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          Tell people what the money is for. At least 20 characters.
        </p>
        {fieldErrorList("story")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="target" className={labelClassName}>
            Target amount (GH₵)
          </label>
          <input
            id="target"
            type="text"
            inputMode="decimal"
            required
            placeholder="5000.00"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          {fieldErrorList("targetAmountPesewas")}
        </div>
        <div>
          <label htmlFor="deadline" className={labelClassName}>
            Deadline
          </label>
          <input
            id="deadline"
            type="datetime-local"
            required
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          {fieldErrorList("deadline")}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className={labelClassName}>
            Category <span className="font-normal text-zinc-500">(optional)</span>
          </label>
          <input
            id="category"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`${inputClassName} mt-1.5`}
          />
          {fieldErrorList("category")}
        </div>
        <div>
          <label htmlFor="status" className={labelClassName}>
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as "draft" | "active")}
            className={`${inputClassName} mt-1.5`}
          >
            <option value="draft">Draft (not public)</option>
            <option value="active">Active (public now)</option>
          </select>
          {fieldErrorList("status")}
        </div>
      </div>

      <div>
        <label htmlFor="photoUrl" className={labelClassName}>
          Photo URL <span className="font-normal text-zinc-500">(optional)</span>
        </label>
        <input
          id="photoUrl"
          type="url"
          placeholder="https://…"
          value={photoUrl}
          onChange={(e) => setPhotoUrl(e.target.value)}
          className={`${inputClassName} mt-1.5`}
        />
        {fieldErrorList("photoUrl")}
      </div>

      {error || otherErrors.length > 0 ? (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800 dark:bg-red-950 dark:text-red-300"
        >
          {error ? <p>{error}</p> : null}
          {otherErrors.map((e, i) => (
            <p key={i}>
              {e.field}: {e.message}
            </p>
          ))}
        </div>
      ) : null}

      <div>
        <button type="submit" disabled={busy} className={primaryButtonClassName}>
          {busy ? "Creating…" : "Create contribution"}
        </button>
      </div>
    </form>
  );
}
