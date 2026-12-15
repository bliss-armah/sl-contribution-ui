/** Format integer pesewas as GH₵ with commas and 2 decimal places. */
export function formatGhs(pesewas: number): string {
  const cedis = pesewas / 100;
  return `GH₵${cedis.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Parse a GH₵ decimal string (e.g. "250" or "250.50") into integer
 * pesewas. Returns null when invalid, non-positive, or more than 2dp.
 */
export function parseGhsToPesewas(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole, fraction = ""] = trimmed.split(".");
  const pesewas =
    Number.parseInt(whole, 10) * 100 +
    Number.parseInt(fraction.padEnd(2, "0"), 10);
  if (!Number.isSafeInteger(pesewas) || pesewas <= 0) return null;
  return pesewas;
}

/** Real percentage raised; may exceed 100. */
export function progressPercent(
  raisedPesewas: number,
  targetPesewas: number,
): number {
  if (targetPesewas <= 0) return 0;
  return Math.round((raisedPesewas / targetPesewas) * 100);
}

/** Whole days until the deadline, or null when there is no deadline. */
export function daysLeft(deadline: string | null, now = new Date()): number | null {
  if (!deadline) return null;
  const ms = new Date(deadline).getTime() - now.getTime();
  if (Number.isNaN(ms)) return null;
  return Math.ceil(ms / 86_400_000);
}

export function daysLeftLabel(deadline: string | null): string {
  const days = daysLeft(deadline);
  if (days === null) return "No deadline";
  if (days <= 0) return "Ended";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

/**
 * Gross-up for the contributor-covers-fee rule: Paystack Ghana takes
 * 1.95%, so the charge is ceil(amount / 0.9805) and the full intended
 * amount reaches the cause. Integer math only: ceil(a * 10000 / 9805).
 * Example: GH₵100.00 (10000) -> GH₵101.99 (10199), processing GH₵1.99.
 * The API computes the authoritative charge; this mirrors it for display.
 */
export function chargedPesewas(amountPesewas: number): number {
  return Math.ceil((amountPesewas * 10_000) / 9_805);
}

/** Processing portion added on top of the intended contribution. */
export function processingPesewas(amountPesewas: number): number {
  return chargedPesewas(amountPesewas) - amountPesewas;
}

export function formatDate(iso: string | null): string {
  if (!iso) return "No deadline";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "No deadline";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function excerpt(text: string, maxLength = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatDateShort(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "just now" / "5 minutes ago" / "3 days ago", then a plain date. */
export function relativeTimeLabel(iso: string, now = new Date()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const seconds = Math.floor((now.getTime() - then) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return days === 1 ? "1 day ago" : `${days} days ago`;
  return formatDate(iso);
}

/** Loose Ghana number: 0XXXXXXXXX, 233XXXXXXXXX, or +233XXXXXXXXX. */
export function isValidGhanaPhone(phone: string): boolean {
  const compact = phone.replace(/[\s()-]/g, "");
  return /^(\+233|233|0)\d{9}$/.test(compact);
}

/** Normalize to 233XXXXXXXXX, matching what the API stores. */
export function normalizeGhanaPhone(phone: string): string {
  return `233${phone.replace(/[\s()-]/g, "").slice(-9)}`;
}

/** Initials for avatar fallbacks: first letters of first/last name parts. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}
