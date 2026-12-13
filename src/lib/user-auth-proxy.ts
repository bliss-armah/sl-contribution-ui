import { NextResponse } from "next/server";
import { API_URL, USER_COOKIE, apiFetch, apiUnavailableBody } from "./api";
import {
  apiFailureResponse,
  assertSameOrigin,
  proxyHeaders,
  readJsonCapped,
  requireContentType,
} from "./request-guard";
import { parseUser } from "./users";
import {
  USER_SESSION_MAX_AGE,
  stripToken,
  userCookieOptions,
} from "./user-proxy";

/**
 * Shared register/login proxy: forwards credentials to the API, stores
 * the returned token in the httpOnly user cookie, and returns only the
 * user object to the browser. The token never reaches browser JS.
 */
export async function proxyUserAuth(
  request: Request,
  apiPath: "/users/register" | "/users/login",
): Promise<NextResponse> {
  const rejected = assertSameOrigin(request);
  if (rejected) return rejected;
  const wrongType = requireContentType(request, "json");
  if (wrongType) return wrongType;
  const read = await readJsonCapped(request);
  if ("response" in read) return read.response;
  const body: unknown = read.body;

  let response: Response;
  try {
    response = await apiFetch(`${API_URL}${apiPath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...proxyHeaders(request),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch (error) {
    return apiFailureResponse(error);
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    return NextResponse.json(
      sanitizeAuthError(data, apiPath) ?? apiUnavailableBody(),
      { status: response.status },
    );
  }

  const token =
    typeof data === "object" && data !== null
      ? (data as Record<string, unknown>).token
      : null;
  if (typeof token !== "string" || token === "") {
    // Auth succeeded at the API but no session token came back; there is
    // nothing safe to store, so report unavailability rather than
    // pretending the user is signed in.
    return NextResponse.json(apiUnavailableBody(), { status: 502 });
  }

  // Forward the API status: 201 for register, 200 for login.
  const result = NextResponse.json(
    { user: parseUser(data) },
    { status: response.status },
  );
  result.cookies.set(
    USER_COOKIE,
    token,
    userCookieOptions(USER_SESSION_MAX_AGE),
  );
  return result;
}

/**
 * No account enumeration: a top-level API message on login/register can
 * reveal whether an email is registered ("no account with that
 * email", "email already taken"), so it is replaced with a generic
 * one. Field-level validation details (password too short, etc.) are
 * kept; they describe the submitted input, not the account database.
 */
function sanitizeAuthError(
  data: unknown,
  apiPath: "/users/register" | "/users/login",
): unknown {
  const stripped = stripToken(data);
  if (typeof stripped !== "object" || stripped === null) return stripped;
  const error = (stripped as Record<string, unknown>).error;
  if (typeof error !== "object" || error === null) return stripped;
  const errorRecord = error as Record<string, unknown>;
  const details = Array.isArray(errorRecord.details)
    ? errorRecord.details
    : [];
  return {
    ...(stripped as Record<string, unknown>),
    error: {
      ...errorRecord,
      message:
        details.length > 0
          ? errorRecord.message
          : apiPath === "/users/login"
            ? "Email or password is incorrect. Please try again."
            : "We could not create your account with those details. If you already have an account, log in instead.",
    },
  };
}
