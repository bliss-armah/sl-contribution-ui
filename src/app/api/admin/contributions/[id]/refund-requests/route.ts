import { proxyAdminRequest } from "@/lib/admin-proxy";

/** Request-refund proxy (POST /admin/contributions/:id/refund-requests). */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyAdminRequest(
    request,
    `/admin/contributions/${encodeURIComponent(id)}/refund-requests`,
    "POST",
  );
}
