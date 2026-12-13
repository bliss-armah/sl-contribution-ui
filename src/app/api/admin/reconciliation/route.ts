import { proxyAdminRequest } from "@/lib/admin-proxy";

/** Reconciliation refresh proxy (GET /admin/reconciliation). */
export async function GET(request: Request) {
  return proxyAdminRequest(request, "/admin/reconciliation", "GET");
}
