import { proxyAdminUpload } from "@/lib/admin-proxy";

/** Campaign image upload proxy: admin cookie attached server-side. */
export async function POST(request: Request) {
  return proxyAdminUpload(request, "/admin/campaigns/image");
}
