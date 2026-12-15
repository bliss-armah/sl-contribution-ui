"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  photoUrl: "Photo",
  status: "Status",
};

export function NewCampaignForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [target, setTarget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [category, setCategory] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  // Set once the image is uploaded; reused if campaign creation then
  // fails, so a retry never uploads (or orphans) a second copy.
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(
    null,
  );
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  function choosePhoto(file: File | null) {
    setUploadedPhotoUrl(null);
    setPhotoFile(file);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  }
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
      let photoUrl = uploadedPhotoUrl;
      if (photoFile && !photoUrl) {
        const formData = new FormData();
        formData.append("file", photoFile);
        const upload = await fetch("/api/admin/campaigns/image", {
          method: "POST",
          body: formData,
        });
        if (upload.status === 401) {
          router.push("/admin/login");
          return;
        }
        const uploadBody = await upload.json().catch(() => null);
        if (!upload.ok || typeof uploadBody?.photoUrl !== "string") {
          const parsed = parseApiError(
            uploadBody,
            "Could not upload the photo. Please try again.",
          );
          setError(parsed.message);
          return;
        }
        photoUrl = uploadBody.photoUrl;
        setUploadedPhotoUrl(photoUrl);
      }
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
          ...(photoUrl ? { photoUrl } : {}),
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
      <ul className="mt-1.5 text-sm text-red">
        {errors.map((e, i) => (
          <li key={i}>{e.message}</li>
        ))}
      </ul>
    );
  }

  const otherErrors = fieldErrors.filter((e) => !(e.field in FIELD_LABELS));

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-4 sm:mt-8 sm:gap-5" noValidate>
      <div>
        <label htmlFor="title" className={labelClassName}>
          Title
        </label>
        <input
          id="title"
          type="text"
          autoCapitalize="sentences"
          enterKeyHint="next"
          placeholder="e.g. Old School Library Renovation"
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
          rows={5}
          value={story}
          onChange={(e) => setStory(e.target.value)}
          className={`${inputClassName} mt-1.5`}
        />
        <p className="mt-1.5 text-sm text-muted">
          Tell people what the money is for. At least 20 characters.
        </p>
        {fieldErrorList("story")}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        <div>
          <label htmlFor="target" className={labelClassName}>
            Target amount (GH₵)
          </label>
          <input
            id="target"
            type="text"
            inputMode="decimal"
            enterKeyHint="next"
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

      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <div>
          <label htmlFor="category" className={labelClassName}>
            Category <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="category"
            type="text"
            autoCapitalize="words"
            enterKeyHint="next"
            placeholder="Education"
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
        <label htmlFor="photo" className={labelClassName}>
          Photo <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          ref={photoInputRef}
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => choosePhoto(e.target.files?.[0] ?? null)}
        />
        {photoPreview ? (
          <div className="mt-1.5 overflow-hidden rounded-2xl border border-line">
            {/* Local object-URL preview of the chosen file. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoPreview}
              alt="Chosen contribution photo"
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="flex flex-wrap items-center gap-3 bg-cream px-4 py-3">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-paper px-4 sm:flex-none sm:px-5 text-sm font-semibold text-ink transition-colors hover:bg-sand"
              >
                Replace photo
              </button>
              <button
                type="button"
                onClick={() => {
                  choosePhoto(null);
                  if (photoInputRef.current) photoInputRef.current.value = "";
                }}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-4 sm:flex-none sm:px-5 text-sm font-semibold text-red transition-colors hover:bg-red-bg"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="mt-1.5 flex min-h-12 w-full items-center justify-center rounded-2xl border border-dashed border-line-strong bg-cream px-4 py-3 text-base font-semibold text-ink transition-colors hover:bg-paper"
          >
            Upload a photo from your device
          </button>
        )}
        <p className="mt-1.5 text-sm text-muted">
          JPEG, PNG or WebP, up to 2 MB. Shown on the contribution card
          and page.
        </p>
        {fieldErrorList("photoUrl")}
      </div>

      {error || otherErrors.length > 0 ? (
        <div
          role="alert"
          className="rounded-xl bg-red-bg px-3 py-2.5 text-sm text-red"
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
        <button type="submit" disabled={busy} className={`${primaryButtonClassName} min-h-[52px] w-full text-base sm:min-h-12 sm:w-auto sm:text-[15px]`}>
          {busy ? "Creating…" : "Create contribution"}
        </button>
      </div>
    </form>
  );
}
