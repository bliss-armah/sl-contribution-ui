import { NextResponse } from "next/server";
import { API_URL, apiUnavailableBody } from "@/lib/api";
import { getAdminToken } from "@/lib/auth";

/**
 * Create-campaign proxy: attaches the httpOnly cookie token server-side
 * so browser code never handles the token.
 */
export async function POST(request: Request) {
  const token = await getAdminToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Not logged in" } },
      { status: 401 },
    );
  }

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
    response = await fetch(`${API_URL}/admin/campaigns`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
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
