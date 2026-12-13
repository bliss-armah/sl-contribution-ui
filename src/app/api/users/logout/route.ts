import { NextResponse } from "next/server";
import { USER_COOKIE } from "@/lib/api";
import { assertSameOrigin } from "@/lib/request-guard";
import { userCookieOptions } from "@/lib/user-proxy";

export async function POST(request: Request) {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  const result = NextResponse.json({ ok: true });
  result.cookies.set(USER_COOKIE, "", userCookieOptions(0));
  return result;
}
