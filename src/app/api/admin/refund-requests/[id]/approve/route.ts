import { proxyAdminRequest } from "@/lib/admin-proxy";

/** Approve-refund proxy (POST /admin/refund-requests/:id/approve). */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyAdminRequest(
    request,
    `/admin/refund-requests/${encodeURIComponent(id)}/approve`,
    "POST",
  );
}
