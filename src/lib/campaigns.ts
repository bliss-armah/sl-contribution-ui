import { API_URL, apiFetch } from "./api";
import type { Campaign } from "./types";

export type CampaignListResult =
  | { ok: true; campaigns: Campaign[] }
  | { ok: false; campaigns: [] };

/** Public list of active campaigns. Never throws: API-down is a state. */
export async function fetchActiveCampaigns(): Promise<CampaignListResult> {
  try {
    const response = await apiFetch(`${API_URL}/campaigns`, {
      cache: "no-store",
    });
    if (!response.ok) return { ok: false, campaigns: [] };
    const data = (await response.json()) as { campaigns: Campaign[] };
    return { ok: true, campaigns: data.campaigns ?? [] };
  } catch {
    return { ok: false, campaigns: [] };
  }
}

export type CampaignResult =
  | { state: "found"; campaign: Campaign }
  | { state: "not-found" }
  | { state: "unavailable" };

export async function fetchCampaign(slug: string): Promise<CampaignResult> {
  try {
    const response = await apiFetch(
      `${API_URL}/campaigns/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );
    if (response.status === 404) return { state: "not-found" };
    if (!response.ok) return { state: "unavailable" };
    const data = (await response.json()) as { campaign: Campaign };
    return { state: "found", campaign: data.campaign };
  } catch {
    return { state: "unavailable" };
  }
}

/** All campaigns for the admin dashboard. Null means the API failed. */
export async function fetchAdminCampaigns(
  token: string,
): Promise<Campaign[] | null> {
  try {
    const response = await apiFetch(`${API_URL}/admin/campaigns`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { campaigns: Campaign[] };
    return data.campaigns ?? [];
  } catch {
    return null;
  }
}
