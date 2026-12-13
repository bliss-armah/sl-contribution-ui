import { NextResponse } from "next/server";
import { API_URL, apiFetch, apiUnavailableBody } from "@/lib/api";
import {
  apiFailureResponse,
  assertSameOrigin,
  proxyHeaders,
  readJsonCapped,
  requireContentType,
} from "@/lib/request-guard";
import { getUserToken } from "@/lib/users";

/**
 * Contribute proxy. Guests contribute exactly as before; when a user
 * cookie is present its token is attached server-side so the
 * contribution lands in the contributor's account. The token never
 * reaches browser JavaScript.
 *
 * The Idempotency-Key is forwarded unchanged (one key per payment
 * intent, minted by the form). The client IP is NOT forwarded raw:
 * proxyHeaders derives it from platform-trusted headers and sends it
 * as x-sl-client-ip alongside the UI proxy secret, so the API's
 * per-IP velocity limits see the contributor, not this server, and a
 * client cannot spoof the IP by forging forwarding headers.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  const wrongType = requireContentType(request, "json");
  if (wrongType) return wrongType;

  const { slug } = await params;

  const read = await readJsonCapped(request);
  if ("response" in read) return read.response;
  const body: unknown = read.body;

  const token = await getUserToken();
  const idempotencyKey = request.headers.get("idempotency-key");

  async function attempt(withToken: boolean): Promise<Response> {
    return apiFetch(
      `${API_URL}/campaigns/${encodeURIComponent(slug)}/contributions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...proxyHeaders(request),
          ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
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
      // rejected attempt created nothing payable. The response then
      // carries linkedToAccount: false, and the form warns a signed-in
      // contributor before sending them to payment.
      response = await attempt(false);
    }
  } catch (error) {
    return apiFailureResponse(error);
  }

  const data: unknown = await response.json().catch(() => null);
  return NextResponse.json(data ?? apiUnavailableBody(), {
    status: response.status,
  });
}
