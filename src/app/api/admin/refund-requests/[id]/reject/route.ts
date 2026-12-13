import { proxyAdminRequest } from "@/lib/admin-proxy";

/** Reject-refund proxy (POST /admin/refund-requests/:id/reject). */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyAdminRequest(
    request,
    `/admin/refund-requests/${encodeURIComponent(id)}/reject`,
    "POST",
  );
}
