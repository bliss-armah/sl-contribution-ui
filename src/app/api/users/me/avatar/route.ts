import { proxyUserUpload } from "@/lib/user-proxy";

export async function POST(request: Request) {
  return proxyUserUpload(request, "/users/me/avatar");
}
