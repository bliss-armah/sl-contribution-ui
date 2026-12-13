/**
 * Open-redirect guard for ?next= after login/register. Only internal
 * absolute paths are honored; anything else (full URLs, protocol-relative
 * //host, backslash tricks, auth pages that would loop) falls back.
 */
export function safeNextPath(
  next: string | string[] | undefined,
  fallback = "/me",
): string {
  const value = Array.isArray(next) ? next[0] : next;
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\")) return fallback;
  let url: URL;
  try {
    url = new URL(value, "http://internal.invalid");
  } catch {
    return fallback;
  }
  if (url.origin !== "http://internal.invalid") return fallback;
  if (url.pathname === "/login" || url.pathname === "/register") {
    return fallback;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}
