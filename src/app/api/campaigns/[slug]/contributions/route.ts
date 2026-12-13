import { NextResponse } from "next/server";
import { API_URL, apiUnavailableBody } from "@/lib/api";
import { getUserToken } from "@/lib/users";

/**
 * Contribute proxy. Guests contribute exactly as before; when a user
 * cookie is present its token is attached server-side so the
 * contribution lands in the contributor's account. The token never
 * reaches browser JavaScript.
 *
 * The Idempotency-Key is forwarded unchanged (one key per payment
 * intent, minted by the form), and the client IP headers are forwarded
 * so the API's per-IP velocity limits still see the contributor, not
 * this server.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Malformed request body" } },
      { status: 400 },
    );
  }

  const token = await getUserToken();
  const idempotencyKey = request.headers.get("idempotency-key");
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  async function attempt(withToken: boolean): Promise<Response> {
    return fetch(
      `${API_URL}/campaigns/${encodeURIComponent(slug)}/contributions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
          ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
          ...(realIp ? { "X-Real-IP": realIp } : {}),
          ...(withToken && token
            ? { Authorization: `Bearer ${token}` }
            : {}),
        },
        body: JSON.stringify(body),
        cache: "no-store",
      },
    );
  }

  let response: Response;
  try {
    response = await attempt(true);
    if (token && (response.status === 401 || response.status === 403)) {
      // A stale user session must not block giving: retry once as a
      // guest. The same Idempotency-Key makes the retry safe; the
      // rejected attempt created nothing payable.
      response = await attempt(false);
    }
  } catch {
    return NextResponse.json(apiUnavailableBody(), { status: 502 });
  }

  const data: unknown = await response.json().catch(() => null);
  return NextResponse.json(data ?? apiUnavailableBody(), {
    status: response.status,
  });
}
