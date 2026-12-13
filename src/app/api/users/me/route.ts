import { proxyUserRequest } from "@/lib/user-proxy";

export async function PATCH(request: Request) {
  return proxyUserRequest(request, "/users/me", "PATCH");
}
