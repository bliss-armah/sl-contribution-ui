import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/api";

export async function POST() {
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
