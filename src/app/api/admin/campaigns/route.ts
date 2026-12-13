import { NextResponse } from "next/server";
import { API_URL, apiFetch, apiUnavailableBody } from "@/lib/api";
import {
  apiFailureResponse,
  assertSameOrigin,
  proxyHeaders,
  readJsonCapped,
  requireContentType,
} from "@/lib/request-guard";
import { getAdminToken } from "@/lib/auth";

/**
 * Create-campaign proxy: attaches the httpOnly cookie token server-side
 * so browser code never handles the token.
 */
export async function POST(request: Request) {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  const wrongType = requireContentType(request, "json");
  if (wrongType) return wrongType;

  const token = await getAdminToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Not logged in" } },
      { status: 401 },
    );
  }

  const read = await readJsonCapped(request);
  if ("response" in read) return read.response;
  const body: unknown = read.body;

  let response: Response;
  try {
    response = await apiFetch(`${API_URL}/admin/campaigns`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...proxyHeaders(request),
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch (error) {
    return apiFailureResponse(error);
  }

  const data = await response.json().catch(() => null);
  return NextResponse.json(data ?? apiUnavailableBody(), {
    status: response.status,
  });
}
