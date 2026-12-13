import { NextResponse } from "next/server";
import { API_URL, AUTH_COOKIE, apiFetch, apiUnavailableBody } from "@/lib/api";
import {
  apiFailureResponse,
  assertSameOrigin,
  proxyHeaders,
  readJsonCapped,
  requireContentType,
} from "@/lib/request-guard";
import type { Admin } from "@/lib/types";

export async function POST(request: Request) {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  const wrongType = requireContentType(request, "json");
  if (wrongType) return wrongType;
  const read = await readJsonCapped(request);
  if ("response" in read) return read.response;
  const body: unknown = read.body;

  let response: Response;
  try {
    response = await apiFetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...proxyHeaders(request),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch (error) {
    return apiFailureResponse(error);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return NextResponse.json(data ?? apiUnavailableBody(), {
      status: response.status,
    });
  }

  const { token, admin } = data as { token: string; admin: Admin };
  // The token stays server-side; the browser only learns who logged in.
  const result = NextResponse.json({ admin });
  result.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return result;
}
