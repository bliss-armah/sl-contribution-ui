import { NextResponse } from "next/server";
import { apiUnavailableBody } from "./api";

/**
 * Server-only guards for cookie-authenticated route handlers.
 *
 * This module reads UI_PROXY_SECRET, so it must only ever be imported
 * from route handlers and other server code, never from a client
 * component (src/lib/api.ts IS client-imported, which is why the
 * secret does not live there).
 */

export const JSON_BODY_LIMIT = 64 * 1024;
export const AVATAR_BODY_LIMIT = Math.floor(2.1 * 1024 * 1024);

function errorResponse(
  status: number,
  code: string,
  message: string,
): NextResponse {
  return NextResponse.json({ error: { code, message } }, { status });
}

/**
 * CSRF / origin check for cookie mutations. Browsers always send
 * Origin on cross-origin POSTs and Sec-Fetch-Site on fetch requests,
 * so a cross-site form or fetch is rejected even though SameSite=Lax
 * already withholds the cookie on most cross-site POSTs. Requests
 * with neither header (curl, health checks) pass: they carry no
 * ambient browser authority to abuse.
 */
export function assertSameOrigin(request: Request): NextResponse | null {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return errorResponse(403, "FORBIDDEN", "Cross-site request rejected");
  }
  const origin = request.headers.get("origin");
  if (origin) {
    let originHost: string;
    try {
      originHost = new URL(origin).host;
    } catch {
      return errorResponse(403, "FORBIDDEN", "Cross-site request rejected");
    }
    if (originHost !== new URL(request.url).host) {
      return errorResponse(403, "FORBIDDEN", "Cross-site request rejected");
    }
  }
  return null;
}

/**
 * Content-Type enforcement. Requiring application/json (or multipart
 * for the avatar upload) kills "simple request" CSRF: a cross-site
 * form can only send text/plain, urlencoded or multipart bodies
 * without a CORS preflight.
 */
export function requireContentType(
  request: Request,
  kind: "json" | "multipart",
): NextResponse | null {
  const contentType = request.headers.get("content-type") ?? "";
  const mediaType = contentType.split(";")[0].trim().toLowerCase();
  const ok =
    kind === "json"
      ? mediaType === "application/json"
      : mediaType === "multipart/form-data";
  if (!ok) {
    return errorResponse(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      kind === "json"
        ? "Content-Type must be application/json"
        : "Content-Type must be multipart/form-data",
    );
  }
  return null;
}

/**
 * Read a request body with a hard size cap. Content-Length is checked
 * before buffering, and the stream itself is capped as it is read, so
 * a lying or absent Content-Length cannot grow memory past the cap.
 */
export async function readBodyCapped(
  request: Request,
  limit: number,
): Promise<{ bytes: Uint8Array } | { response: NextResponse }> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > limit) {
    return {
      response: errorResponse(413, "PAYLOAD_TOO_LARGE", "Request body too large"),
    };
  }
  if (!request.body) return { bytes: new Uint8Array(0) };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel().catch(() => undefined);
      return {
        response: errorResponse(
          413,
          "PAYLOAD_TOO_LARGE",
          "Request body too large",
        ),
      };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { bytes };
}

/** readBodyCapped + JSON parse. Empty body parses as undefined. */
export async function readJsonCapped(
  request: Request,
  limit: number = JSON_BODY_LIMIT,
): Promise<
  | { body: unknown; text: string }
  | { body: undefined; text: "" }
  | { response: NextResponse }
> {
  const read = await readBodyCapped(request, limit);
  if ("response" in read) return read;
  const text = new TextDecoder().decode(read.bytes);
  if (text.trim() === "") return { body: undefined, text: "" };
  try {
    return { body: JSON.parse(text) as unknown, text };
  } catch {
    return {
      response: errorResponse(400, "BAD_REQUEST", "Malformed request body"),
    };
  }
}

/**
 * The real client IP, from platform-set headers in trust order. The
 * raw client-supplied X-Forwarded-For chain is never forwarded
 * verbatim: only its first entry is used, and only when no platform
 * header is present. The API trusts x-sl-client-ip only when it also
 * carries the shared UI_PROXY_SECRET, so a client cannot spoof its
 * IP by calling the API (or this UI) with forged headers in
 * production, where the platform overwrites these.
 */
export function clientIp(request: Request): string | null {
  const candidates = [
    firstEntry(request.headers.get("x-vercel-forwarded-for")),
    firstEntry(request.headers.get("cf-connecting-ip")),
    firstEntry(request.headers.get("x-real-ip")),
    firstEntry(request.headers.get("x-forwarded-for")),
  ];
  for (const candidate of candidates) {
    if (candidate && isPlausibleIp(candidate)) return candidate;
  }
  return null;
}

function firstEntry(value: string | null): string | null {
  if (!value) return null;
  const first = value.split(",")[0].trim();
  return first === "" ? null : first;
}

function isPlausibleIp(value: string): boolean {
  // IPv4 or IPv6 (incl. zone-less forms); reject anything with spaces
  // or header-smuggling characters rather than forwarding it.
  return value.length <= 45 && /^[0-9a-fA-F:.]+$/.test(value);
}

/**
 * Headers proving to the API that a proxied request came through this
 * UI, plus the derived client IP for its per-IP rate limits. The
 * secret is server-only env (never NEXT_PUBLIC_*); when unset (local
 * dev without the API side configured) the header is omitted.
 */
export function proxyHeaders(request: Request): Record<string, string> {
  const headers: Record<string, string> = {};
  const secret = process.env.UI_PROXY_SECRET;
  if (secret) headers["x-sl-ui-secret"] = secret;
  const ip = clientIp(request);
  if (ip) headers["x-sl-client-ip"] = ip;
  return headers;
}

/** 504 for an API timeout, 502 for any other API fetch failure. */
export function apiFailureResponse(error: unknown): NextResponse {
  const name =
    typeof error === "object" && error !== null
      ? (error as { name?: unknown }).name
      : null;
  if (name === "TimeoutError" || name === "AbortError") {
    return NextResponse.json(
      {
        error: {
          code: "API_TIMEOUT",
          message:
            "The service took too long to respond. Please try again shortly.",
        },
      },
      { status: 504 },
    );
  }
  return NextResponse.json(apiUnavailableBody(), { status: 502 });
}
