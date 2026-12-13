import { proxyAdminRequest } from "@/lib/admin-proxy";

/** Kill-switch toggle proxy (PATCH /admin/settings). */
export async function PATCH(request: Request) {
  return proxyAdminRequest(request, "/admin/settings", "PATCH");
}
