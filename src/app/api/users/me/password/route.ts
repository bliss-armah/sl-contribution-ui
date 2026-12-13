import { proxyUserRequest } from "@/lib/user-proxy";

export async function POST(request: Request) {
  return proxyUserRequest(request, "/users/me/password", "POST");
}
