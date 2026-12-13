import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL, AUTH_COOKIE, apiFetch } from "./api";
import type { Admin } from "./types";

export async function getAdminToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(AUTH_COOKIE)?.value ?? null;
}

export type AdminSession =
  | { admin: Admin; token: string; apiDown: false }
  | { admin: null; token: string; apiDown: true };

/**
 * Server-side auth check for admin pages: reads the httpOnly cookie and
 * verifies it against GET /auth/me. No cookie or a rejected token
 * redirects to /admin/login. If the API itself is unreachable we return
 * apiDown so the page can say so instead of looping through login.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const token = await getAdminToken();
  if (!token) redirect("/admin/login");

  let response: Response;
  try {
    response = await apiFetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    return { admin: null, token, apiDown: true };
  }

  if (response.status === 401) redirect("/admin/login");
  if (!response.ok) return { admin: null, token, apiDown: true };

  const data = (await response.json()) as { admin: Admin };
  return { admin: data.admin, token, apiDown: false };
}
