import { NextResponse } from "next/server";
import { API_URL, apiUnavailableBody } from "./api";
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
  const token = await getAdminToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Not logged in" } },
      { status: 401 },
    );
  }

  let body: string | undefined;
  if (method !== "GET") {
    const text = await request.text();
    if (text.trim() !== "") {
      try {
        JSON.parse(text);
      } catch {
        return NextResponse.json(
          { error: { code: "BAD_REQUEST", message: "Malformed request body" } },
          { status: 400 },
        );
      }
      body = text;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${apiPath}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${token}`,
      },
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(apiUnavailableBody(), { status: 502 });
  }

  const data = await response.json().catch(() => null);
  return NextResponse.json(data ?? apiUnavailableBody(), {
    status: response.status,
  });
}
