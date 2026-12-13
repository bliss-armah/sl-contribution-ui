import { NextResponse } from "next/server";
import { API_URL, USER_COOKIE, apiUnavailableBody } from "./api";
import { getUserToken } from "./users";

/**
 * Shared contributor-account mutation proxy, mirroring admin-proxy:
 * attaches the httpOnly user-cookie token server-side so browser code
 * never handles the token, forwards the JSON body, and passes the API
 * status and body through unchanged so client components can branch on
 * the API error code. Any token field in an API response is stripped
 * before it can reach the browser.
 */
export async function proxyUserRequest(
  request: Request,
  apiPath: string,
  method: "POST" | "PATCH",
): Promise<NextResponse> {
  const token = await getUserToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Not logged in" } },
      { status: 401 },
    );
  }

  const text = await request.text();
  let body: string | undefined;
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

  const data: unknown = await response.json().catch(() => null);
  return NextResponse.json(stripToken(data) ?? apiUnavailableBody(), {
    status: response.status,
  });
}

/**
 * Multipart variant for the avatar upload: forwards the form data
 * (field "file") with the cookie token attached server-side.
 */
export async function proxyUserUpload(
  request: Request,
  apiPath: string,
): Promise<NextResponse> {
  const token = await getUserToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Not logged in" } },
      { status: 401 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Malformed request body" } },
      { status: 400 },
    );
  }

  let response: Response;
  try {
    // No Content-Type header: fetch sets the multipart boundary itself.
    response = await fetch(`${API_URL}${apiPath}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(apiUnavailableBody(), { status: 502 });
  }

  const data: unknown = await response.json().catch(() => null);
  return NextResponse.json(stripToken(data) ?? apiUnavailableBody(), {
    status: response.status,
  });
}

/** The API token must never reach browser JavaScript. */
export function stripToken(data: unknown): unknown {
  if (typeof data !== "object" || data === null) return data;
  const copy = { ...(data as Record<string, unknown>) };
  delete copy.token;
  return copy;
}

/** Cookie options for the user session, matching the admin cookie. */
export function userCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export const USER_SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export { USER_COOKIE };
