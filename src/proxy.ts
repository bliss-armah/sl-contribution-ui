import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { API_URL, AUTH_COOKIE, USER_COOKIE, apiFetch } from "@/lib/api";

/**
 * Pre-render checks:
 * - Admin pages: optimistic cookie-presence check. The token itself is
 *   verified server-side against GET /auth/me in each admin page.
 * - Contributor pages (/me, /me/profile): same pattern with the user
 *   cookie, redirecting to /login with a next back to the page asked
 *   for. The token is verified against GET /users/me in each page.
 * - Public campaign and profile pages: with Cache Components the shell
 *   streams with a 200 before notFound() runs, so a missing slug or
 *   username is checked here to return a real 404. If the API is
 *   unreachable the request passes through and the page shows its
 *   unavailable state.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/c/") || pathname.startsWith("/u/")) {
    const segment = pathname.slice(3);
    if (segment && !segment.includes("/")) {
      const apiPath = pathname.startsWith("/c/")
        ? `/campaigns/${encodeURIComponent(decodeURIComponent(segment))}`
        : `/users/${encodeURIComponent(decodeURIComponent(segment))}`;
      try {
        const response = await apiFetch(`${API_URL}${apiPath}`);
        if (response.status === 404) {
          // A rewrite cannot carry a 404 status (verified by curl), so
          // the not-found page is produced here directly.
          return new NextResponse(NOT_FOUND_HTML, {
            status: 404,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }
      } catch {
        // API down: let the page render its unavailable state.
      }
    }
    return NextResponse.next();
  }

  if (pathname === "/me" || pathname === "/me/profile") {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    const userToken = request.cookies.get(USER_COOKIE)?.value;
    if (!userToken) {
      return NextResponse.redirect(loginUrl);
    }
    try {
      const response = await apiFetch(`${API_URL}/users/me`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      if (response.status === 401 || response.status === 403) {
        const redirect = NextResponse.redirect(loginUrl);
        redirect.cookies.set(USER_COOKIE, "", { path: "/", maxAge: 0 });
        return redirect;
      }
    } catch {
      // API down: let the page render its unavailable state.
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  try {
    const response = await apiFetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 401) {
      const redirect = NextResponse.redirect(
        new URL("/admin/login", request.url),
      );
      redirect.cookies.set(AUTH_COOKIE, "", { path: "/", maxAge: 0 });
      return redirect;
    }
  } catch {
    // API down: let the page render its unavailable state.
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/new",
    "/admin/campaigns/:id",
    "/admin/refunds",
    "/admin/reconciliation",
    "/admin/audit",
    "/c/:slug",
    "/u/:username",
    "/me",
    "/me/profile",
  ],
};

const NOT_FOUND_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found · Star Legends</title>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; color: #18181b; background: #fff; }
  header, footer { border-bottom: 1px solid #e4e4e7; }
  footer { border-bottom: 0; border-top: 1px solid #e4e4e7; color: #71717a; font-size: 14px; }
  .wrap { max-width: 48rem; margin: 0 auto; padding: 16px 20px; }
  main .wrap { padding-top: 56px; padding-bottom: 56px; }
  .brand { font-weight: 600; letter-spacing: -0.01em; }
  h1 { font-size: 24px; letter-spacing: -0.01em; margin: 0; }
  p { color: #52525b; line-height: 1.7; max-width: 36rem; }
  a { color: inherit; font-size: 14px; font-weight: 500; text-underline-offset: 4px; }
</style>
</head>
<body>
<header><div class="wrap"><span class="brand">Star Legends</span> &nbsp; <a href="/">Contributions</a> &nbsp; <a href="/leaderboard">Leaderboard</a></div></header>
<main><div class="wrap">
<h1>Page not found</h1>
<p>This page does not exist, or it is not public.</p>
<a href="/">Back to all contributions</a>
</div></main>
<footer><div class="wrap">Star Legends</div></footer>
</body>
</html>`;
