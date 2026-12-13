import { NextResponse } from "next/server";
import { API_URL, apiFetch, apiUnavailableBody } from "./api";
import {
  apiFailureResponse,
  assertSameOrigin,
  proxyHeaders,
  readJsonCapped,
  requireContentType,
} from "./request-guard";
import { getAdminToken } from "./auth";

/**
 * Shared admin mutation proxy: attaches the httpOnly cookie token
 * server-side so browser code never handles the token, forwards the
 * JSON body (when the method carries one), and passes the API status
 * and body through unchanged so client components can branch on the
 * API error code.
 */
export async function proxyAdminRequest(
  request: Request,
  apiPath: string,
  method: "GET" | "POST" | "PATCH",
): Promise<NextResponse> {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  if (method !== "GET") {
    const wrongType = requireContentType(request, "json");
    if (wrongType) return wrongType;
  }

  const token = await getAdminToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Not logged in" } },
      { status: 401 },
    );
  }

  let body: string | undefined;
  if (method !== "GET") {
    const read = await readJsonCapped(request);
    if ("response" in read) return read.response;
    body = read.text === "" ? undefined : read.text;
  }

  let response: Response;
  try {
    response = await apiFetch(`${API_URL}${apiPath}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...proxyHeaders(request),
        Authorization: `Bearer ${token}`,
      },
      body,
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
