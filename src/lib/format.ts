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
