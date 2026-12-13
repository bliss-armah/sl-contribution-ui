import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/api";
import { assertSameOrigin } from "@/lib/request-guard";

export async function POST(request: Request) {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  const result = NextResponse.json({ ok: true });
  result.cookies.set(AUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return result;
}
