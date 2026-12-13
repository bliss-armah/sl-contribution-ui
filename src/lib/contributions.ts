import { API_URL } from "./api";
import type { AdminContribution } from "./types";

export type AdminContributionsResult =
  | { state: "found"; contributions: AdminContribution[] }
  | { state: "not-found" }
  | { state: "unavailable" };

/**
 * Contributions for one campaign, admin only. The token comes from the
 * httpOnly cookie and is attached server-side, like fetchAdminCampaigns.
 * The list is read defensively: { contributions: [...] } is the contract,
 * but a bare array or { items: [...] } is also accepted so a shape drift
 * degrades to an empty table instead of a crash.
 */
export async function fetchAdminContributions(
  token: string,
  campaignId: string,
): Promise<AdminContributionsResult> {
  let response: Response;
  try {
    response = await fetch(
      `${API_URL}/admin/campaigns/${encodeURIComponent(campaignId)}/contributions`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
  } catch {
    return { state: "unavailable" };
  }
  if (response.status === 404) return { state: "not-found" };
  if (!response.ok) return { state: "unavailable" };

  const data: unknown = await response.json().catch(() => null);
  const list = Array.isArray(data)
    ? data
    : Array.isArray((data as { contributions?: unknown })?.contributions)
      ? (data as { contributions: unknown[] }).contributions
      : Array.isArray((data as { items?: unknown })?.items)
        ? (data as { items: unknown[] }).items
        : [];
  return {
    state: "found",
    contributions: list.filter(isAdminContribution),
  };
}

function isAdminContribution(value: unknown): value is AdminContribution {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.name === "string" &&
    typeof row.amountPesewas === "number" &&
    typeof row.status === "string" &&
    typeof row.reference === "string" &&
    typeof row.createdAt === "string"
  );
}

/**
 * Fee to show for a row: the actual provider fee when the API has it,
 * else the processing amount charged on top, else charged minus
 * intended. Null when none of those are known.
 */
export function contributionFeePesewas(
  contribution: AdminContribution,
): number | null {
  if (typeof contribution.feePesewas === "number") {
    return contribution.feePesewas;
  }
  if (typeof contribution.processingPesewas === "number") {
    return contribution.processingPesewas;
  }
  if (typeof contribution.chargedPesewas === "number") {
    return contribution.chargedPesewas - contribution.amountPesewas;
  }
  return null;
}
