import { API_URL, apiFetch } from "./api";
import type {
  AdminDashboard,
  AuditPage,
  PlatformSettings,
  ReconciliationReport,
  RefundRequestPage,
  RefundStatus,
} from "./types";

/**
 * Server-side admin fetchers. The token comes from the httpOnly cookie
 * and is attached here, never in browser code. Null means the API
 * failed or is unreachable; pages render an unavailable state.
 */
async function adminGet<T>(token: string, path: string): Promise<T | null> {
  try {
    const response = await apiFetch(`${API_URL}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function fetchAdminDashboard(
  token: string,
): Promise<AdminDashboard | null> {
  return adminGet<AdminDashboard>(token, "/admin/dashboard");
}

export function fetchRefundRequests(
  token: string,
  options: { status?: RefundStatus; limit: number; offset: number },
): Promise<RefundRequestPage | null> {
  const params = new URLSearchParams({
    limit: String(options.limit),
    offset: String(options.offset),
  });
  if (options.status) params.set("status", options.status);
  return adminGet<RefundRequestPage>(
    token,
    `/admin/refund-requests?${params.toString()}`,
  );
}

export function fetchReconciliation(
  token: string,
): Promise<ReconciliationReport | null> {
  return adminGet<ReconciliationReport>(token, "/admin/reconciliation");
}

export function fetchAuditPage(
  token: string,
  options: { limit: number; offset: number },
): Promise<AuditPage | null> {
  const params = new URLSearchParams({
    limit: String(options.limit),
    offset: String(options.offset),
  });
  return adminGet<AuditPage>(token, `/admin/audit?${params.toString()}`);
}

/**
 * Public kill-switch state for banner/form disabling. Returns null
 * when the API is unreachable so public pages still render normally
 * instead of blocking on a settings check.
 */
export async function fetchPublicSettings(): Promise<PlatformSettings | null> {
  try {
    const response = await apiFetch(`${API_URL}/settings`, {
      cache: "no-store",
    });
    if (!response.ok) return null;
    const data = (await response.json()) as PlatformSettings;
    return typeof data.contributionsEnabled === "boolean" ? data : null;
  } catch {
    return null;
  }
}
