import { NextResponse } from "next/server";
import { USER_COOKIE } from "@/lib/api";
import { userCookieOptions } from "@/lib/user-proxy";

export async function POST() {
  const result = NextResponse.json({ ok: true });
  result.cookies.set(USER_COOKIE, "", userCookieOptions(0));
  return result;
}
