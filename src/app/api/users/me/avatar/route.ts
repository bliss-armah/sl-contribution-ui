import { proxyUserRequest, proxyUserUpload } from "@/lib/user-proxy";

export async function POST(request: Request) {
  return proxyUserUpload(request, "/users/me/avatar");
}

export async function DELETE(request: Request) {
  return proxyUserRequest(request, "/users/me/avatar", "DELETE");
}
