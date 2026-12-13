import { API_URL, apiFetch } from "./api";
import type { AdminContribution } from "./types";

export type AdminContributionsResult =
  | {
      state: "found";
      contributions: AdminContribution[];
      total: number;
      limit: number;
      offset: number;
    }
  | { state: "not-found" }
  | { state: "unavailable" };

/**
 * Contributions for one campaign, admin only, paginated envelope
 * { contributions, total, limit, offset } with phone/email masked.
 * The token comes from the httpOnly cookie and is attached
 * server-side, like fetchAdminCampaigns.
 */
export async function fetchAdminContributions(
  token: string,
  campaignId: string,
  pagination: { limit: number; offset: number },
): Promise<AdminContributionsResult> {
  const params = new URLSearchParams({
    limit: String(pagination.limit),
    offset: String(pagination.offset),
  });
  let response: Response;
  try {
    response = await apiFetch(
      `${API_URL}/admin/campaigns/${encodeURIComponent(campaignId)}/contributions?${params.toString()}`,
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

  const data = (await response.json().catch(() => null)) as {
    contributions?: unknown;
    total?: unknown;
    limit?: unknown;
    offset?: unknown;
  } | null;
  const list = Array.isArray(data?.contributions) ? data.contributions : [];
  const contributions = list.filter(isAdminContribution);
  return {
    state: "found",
    contributions,
    total: typeof data?.total === "number" ? data.total : contributions.length,
    limit: typeof data?.limit === "number" ? data.limit : pagination.limit,
    offset: typeof data?.offset === "number" ? data.offset : pagination.offset,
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
