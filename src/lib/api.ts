import type { ApiErrorBody, ApiFieldError } from "./types";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/$/, "");

/** httpOnly cookie holding the admin API token. Never readable from JS. */
export const AUTH_COOKIE = "sl_admin_token";

/**
 * httpOnly cookie holding the contributor (user) API token. Deliberately
 * distinct from the admin cookie: user and admin sessions are separate
 * and must never be interchangeable.
 */
export const USER_COOKIE = "sl_user_token";

/**
 * Absolutize an avatar URL from the API. The API returns paths relative
 * to its own origin (e.g. "/uploads/avatars/x.png"); absolute URLs pass
 * through unchanged. Returns null when there is no avatar.
 */
export function avatarSrc(avatarUrl: string | null | undefined): string | null {
  if (!avatarUrl) return null;
  if (/^https?:\/\//i.test(avatarUrl)) return avatarUrl;
  return `${API_URL}/${avatarUrl.replace(/^\//, "")}`;
}

export interface ParsedApiError {
  code: string | null;
  message: string;
  fieldErrors: ApiFieldError[];
}

/** Parse the API error shape { error: { code, message, details? } }. */
export function parseApiError(body: unknown, fallback: string): ParsedApiError {
  const error = (body as ApiErrorBody | null)?.error;
  if (error && typeof error.message === "string") {
    const details = Array.isArray(error.details) ? error.details : [];
    return {
      code: typeof error.code === "string" ? error.code : null,
      message: error.message,
      fieldErrors: details.filter(
        (d): d is ApiFieldError =>
          typeof d?.field === "string" && typeof d?.message === "string",
      ),
    };
  }
  return { code: null, message: fallback, fieldErrors: [] };
}

/**
 * Every server-side UI -> API fetch goes through here so none can hang
 * a page or route handler indefinitely: 10s, then the caller renders
 * its unavailable state (504 in route handlers). Safe in this module:
 * it holds no secret. The proxy secret lives in request-guard.ts,
 * which client components must never import.
 */
export function apiFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
}

export function apiUnavailableBody(): ApiErrorBody {
  return {
    error: {
      code: "API_UNAVAILABLE",
      message: "The service is unavailable right now. Please try again shortly.",
    },
  };
}
