import { proxyAdminRequest } from "@/lib/admin-proxy";

/**
 * Reveal-PII proxy (GET /admin/contributions/:id/reveal). The API
 * audit-logs every reveal against the admin in the cookie.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyAdminRequest(
    request,
    `/admin/contributions/${encodeURIComponent(id)}/reveal`,
    "GET",
  );
}
