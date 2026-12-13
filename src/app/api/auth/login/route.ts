import { NextResponse } from "next/server";
import { API_URL, AUTH_COOKIE, apiUnavailableBody } from "@/lib/api";
import type { Admin } from "@/lib/types";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Malformed request body" } },
      { status: 400 },
    );
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(apiUnavailableBody(), { status: 502 });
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
