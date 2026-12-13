import { proxyUserAuth } from "@/lib/user-auth-proxy";

export async function POST(request: Request) {
  return proxyUserAuth(request, "/users/register");
}
