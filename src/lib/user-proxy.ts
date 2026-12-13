import { NextResponse } from "next/server";
import { API_URL, USER_COOKIE, apiFetch, apiUnavailableBody } from "./api";
import {
  AVATAR_BODY_LIMIT,
  apiFailureResponse,
  assertSameOrigin,
  proxyHeaders,
  readBodyCapped,
  readJsonCapped,
  requireContentType,
} from "./request-guard";
import { getUserToken } from "./users";

/**
 * Shared contributor-account mutation proxy, mirroring admin-proxy:
 * attaches the httpOnly user-cookie token server-side so browser code
 * never handles the token, forwards the JSON body, and passes the API
 * status and body through unchanged so client components can branch on
 * the API error code. Any token field in an API response is stripped
 * before it can reach the browser; on success it instead rotates the
 * session cookie (password change returns a fresh token this way).
 *
 * Every mutation is same-origin checked, JSON content-type enforced
 * (DELETE carries no body), and body-size capped before buffering.
 */
export async function proxyUserRequest(
  request: Request,
  apiPath: string,
  method: "POST" | "PATCH" | "DELETE",
): Promise<NextResponse> {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  if (method !== "DELETE") {
    const wrongType = requireContentType(request, "json");
    if (wrongType) return wrongType;
  }

  const token = await getUserToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Not logged in" } },
      { status: 401 },
    );
  }

  let body: string | undefined;
  if (method !== "DELETE") {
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

  const data: unknown = await response.json().catch(() => null);
  const result = NextResponse.json(stripToken(data) ?? apiUnavailableBody(), {
    status: response.status,
  });
  const freshToken =
    response.ok && typeof data === "object" && data !== null
      ? (data as Record<string, unknown>).token
      : null;
  if (typeof freshToken === "string" && freshToken !== "") {
    result.cookies.set(
      USER_COOKIE,
      freshToken,
      userCookieOptions(USER_SESSION_MAX_AGE),
    );
  }
  return result;
}

/**
 * Multipart variant for the avatar upload: forwards the form data
 * (field "file") with the cookie token attached server-side. The body
 * is read under a hard cap first, then re-parsed as form data, so an
 * oversize upload is rejected before it is buffered or forwarded.
 */
export async function proxyUserUpload(
  request: Request,
  apiPath: string,
): Promise<NextResponse> {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  const wrongType = requireContentType(request, "multipart");
  if (wrongType) return wrongType;

  const token = await getUserToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Not logged in" } },
      { status: 401 },
    );
  }

  const read = await readBodyCapped(request, AVATAR_BODY_LIMIT);
  if ("response" in read) return read.response;

  let formData: FormData;
  try {
    formData = await new Request(request.url, {
      method: "POST",
      headers: {
        "Content-Type": request.headers.get("content-type") ?? "",
      },
      body: read.bytes as BodyInit,
    }).formData();
  } catch {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Malformed request body" } },
      { status: 400 },
    );
  }

  let response: Response;
  try {
    // No Content-Type header: fetch sets the multipart boundary itself.
    response = await apiFetch(`${API_URL}${apiPath}`, {
      method: "POST",
      headers: {
        ...proxyHeaders(request),
        Authorization: `Bearer ${token}`,
      },
      body: formData,
      cache: "no-store",
    });
  } catch (error) {
    return apiFailureResponse(error);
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
