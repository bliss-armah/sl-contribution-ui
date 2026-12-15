import { NextResponse } from "next/server";
import { API_URL, apiFetch, apiUnavailableBody } from "./api";
import {
  AVATAR_BODY_LIMIT,
  apiFailureResponse,
  assertSameOrigin,
  proxyHeaders,
  readBodyCapped,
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

/**
 * Multipart variant for admin image uploads: same capped-body
 * discipline as the user avatar proxy, admin cookie attached
 * server-side.
 */
export async function proxyAdminUpload(
  request: Request,
  apiPath: string,
): Promise<NextResponse> {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  const wrongType = requireContentType(request, "multipart");
  if (wrongType) return wrongType;

  const token = await getAdminToken();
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

  const data = await response.json().catch(() => null);
  return NextResponse.json(data ?? apiUnavailableBody(), {
    status: response.status,
  });
}
