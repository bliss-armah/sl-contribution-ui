import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL, USER_COOKIE, apiFetch } from "./api";
import type {
  Badge,
  LeaderboardEntry,
  MyContribution,
  MyContributionsPage,
  PublicProfile,
  User,
  UserStats,
} from "./types";

/**
 * Server-side contributor-account fetchers. The token comes from the
 * httpOnly user cookie (sl_user_token, distinct from the admin cookie)
 * and is attached here, never in browser code.
 *
 * Response shapes are read defensively where the contract allows
 * variation: bare bodies or wrapped ({ user }, { stats },
 * { leaderboard: [...] } vs [...], { contributions, total, ... }).
 */

export async function getUserToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(USER_COOKIE)?.value ?? null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Normalize a user object from any of the contract's wrappings. */
export function parseUser(body: unknown): User | null {
  const candidate = isRecord(body)
    ? isRecord(body.user)
      ? body.user
      : body
    : null;
  if (!candidate) return null;
  const id = asString(candidate.id);
  const email = asString(candidate.email);
  const displayName = asString(candidate.displayName);
  const username = asString(candidate.username);
  if (!id || !email || !displayName || !username) return null;
  return {
    id,
    email,
    displayName,
    username,
    avatarUrl: asString(candidate.avatarUrl),
    leaderboardOptOut: candidate.leaderboardOptOut === true,
    createdAt: asString(candidate.createdAt) ?? "",
  };
}

/** Badges may arrive as objects or plain label strings. */
export function parseBadges(value: unknown): Badge[] {
  if (!Array.isArray(value)) return [];
  const badges: Badge[] = [];
  for (const item of value) {
    if (typeof item === "string" && item !== "") {
      badges.push({ id: item, label: item, earned: true });
    } else if (isRecord(item)) {
      const label = asString(item.label) ?? asString(item.name);
      if (!label) continue;
      badges.push({
        id: asString(item.id) ?? label,
        label,
        // On a public profile, listed badges are earned ones; only an
        // explicit false means "not yet earned".
        earned: item.earned !== false,
      });
    }
  }
  return badges;
}

export type CurrentUserResult =
  | { state: "signed-in"; user: User; token: string }
  | { state: "signed-out" }
  | { state: "unavailable"; token: string };

/**
 * Who is signed in, per the user cookie verified against GET /users/me.
 * Signed-out covers both "no cookie" and "cookie rejected" (401).
 */
export async function getCurrentUser(): Promise<CurrentUserResult> {
  const token = await getUserToken();
  if (!token) return { state: "signed-out" };

  let response: Response;
  try {
    response = await apiFetch(`${API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    return { state: "unavailable", token };
  }
  if (response.status === 401 || response.status === 403) {
    return { state: "signed-out" };
  }
  if (!response.ok) return { state: "unavailable", token };

  const user = parseUser(await response.json().catch(() => null));
  if (!user) return { state: "unavailable", token };
  return { state: "signed-in", user, token };
}

/** Optional user for public pages (header, contribute prefill). */
export async function getOptionalUser(): Promise<User | null> {
  const result = await getCurrentUser();
  return result.state === "signed-in" ? result.user : null;
}

export type UserSession =
  | { user: User; token: string; apiDown: false }
  | { user: null; token: string; apiDown: true };

/**
 * Auth gate for /me pages: no cookie or a rejected token redirects to
 * /login with a next back to the page asked for. If the API itself is
 * unreachable we return apiDown so the page can say so instead of
 * looping through login (same pattern as requireAdmin).
 */
export async function requireUser(nextPath: string): Promise<UserSession> {
  const result = await getCurrentUser();
  if (result.state === "signed-out") {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  if (result.state === "unavailable") {
    return { user: null, token: result.token, apiDown: true };
  }
  return { user: result.user, token: result.token, apiDown: false };
}

async function userGet(token: string, path: string): Promise<unknown> {
  try {
    const response = await apiFetch(`${API_URL}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return await response.json().catch(() => null);
  } catch {
    return null;
  }
}

export async function fetchMyStats(
  token: string,
): Promise<UserStats | null> {
  const body = await userGet(token, "/users/me/stats");
  const candidate = isRecord(body)
    ? isRecord(body.stats)
      ? body.stats
      : body
    : null;
  if (!candidate) return null;
  const totalGivenPesewas = asNumber(candidate.totalGivenPesewas);
  const contributionCount = asNumber(candidate.contributionCount);
  const campaignsSupported = asNumber(candidate.campaignsSupported);
  if (
    totalGivenPesewas === null ||
    contributionCount === null ||
    campaignsSupported === null
  ) {
    return null;
  }
  return {
    totalGivenPesewas,
    contributionCount,
    campaignsSupported,
    memberSince: asString(candidate.memberSince) ?? "",
    badges: parseBadges(candidate.badges),
  };
}

function parseMyContribution(value: unknown): MyContribution | null {
  if (!isRecord(value)) return null;
  const amountPesewas = asNumber(value.amountPesewas);
  const status = asString(value.status);
  const reference = asString(value.reference);
  const createdAt = asString(value.createdAt);
  if (amountPesewas === null || !status || !reference || !createdAt) {
    return null;
  }
  const campaign = isRecord(value.campaign) ? value.campaign : null;
  return {
    id: asString(value.id) ?? undefined,
    amountPesewas,
    status,
    reference,
    createdAt,
    anonymous: value.anonymous === true,
    campaignTitle:
      asString(campaign?.title) ?? asString(value.campaignTitle),
    campaignSlug: asString(campaign?.slug) ?? asString(value.campaignSlug),
  };
}

export async function fetchMyContributions(
  token: string,
  pagination: { limit: number; offset: number },
): Promise<MyContributionsPage | null> {
  const params = new URLSearchParams({
    limit: String(pagination.limit),
    offset: String(pagination.offset),
  });
  const body = await userGet(
    token,
    `/users/me/contributions?${params.toString()}`,
  );
  if (body === null) return null;
  const list = Array.isArray(body)
    ? body
    : isRecord(body) && Array.isArray(body.contributions)
      ? body.contributions
      : null;
  if (!list) return null;
  const contributions = list
    .map(parseMyContribution)
    .filter((row): row is MyContribution => row !== null);
  const total =
    isRecord(body) && asNumber(body.total) !== null
      ? (body.total as number)
      : contributions.length;
  return {
    contributions,
    total,
    limit: pagination.limit,
    offset: pagination.offset,
  };
}

/** Leaderboard rows may be a bare array or wrapped in { leaderboard }. */
export function parseLeaderboard(body: unknown): LeaderboardEntry[] | null {
  const list = Array.isArray(body)
    ? body
    : isRecord(body) && Array.isArray(body.leaderboard)
      ? body.leaderboard
      : isRecord(body) && Array.isArray(body.entries)
        ? body.entries
        : null;
  if (!list) return null;
  const entries: LeaderboardEntry[] = [];
  for (const item of list) {
    if (!isRecord(item)) continue;
    const user = isRecord(item.user) ? item.user : item;
    const displayName = asString(user.displayName) ?? asString(user.name);
    const totalGivenPesewas = asNumber(item.totalGivenPesewas);
    if (!displayName || totalGivenPesewas === null) continue;
    entries.push({
      rank: asNumber(item.rank) ?? entries.length + 1,
      displayName,
      username: asString(user.username),
      avatarUrl: asString(user.avatarUrl),
      totalGivenPesewas,
      contributionCount: asNumber(item.contributionCount) ?? 0,
    });
  }
  return entries;
}

async function publicGet(path: string): Promise<unknown> {
  try {
    const response = await apiFetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    return await response.json().catch(() => null);
  } catch {
    return null;
  }
}

export type LeaderboardPeriod = "all" | "month";

/** Null means the API failed; an empty array is a real empty board. */
export async function fetchGlobalLeaderboard(
  period: LeaderboardPeriod,
): Promise<LeaderboardEntry[] | null> {
  return parseLeaderboard(
    await publicGet(`/leaderboards/global?period=${period}`),
  );
}

export async function fetchCampaignLeaderboard(
  slug: string,
): Promise<LeaderboardEntry[] | null> {
  return parseLeaderboard(
    await publicGet(`/campaigns/${encodeURIComponent(slug)}/leaderboard`),
  );
}

export type PublicProfileResult =
  | { state: "found"; profile: PublicProfile }
  | { state: "not-found" }
  | { state: "unavailable" };

export async function fetchPublicProfile(
  username: string,
): Promise<PublicProfileResult> {
  let response: Response;
  try {
    response = await apiFetch(
      `${API_URL}/users/${encodeURIComponent(username)}`,
      { cache: "no-store" },
    );
  } catch {
    return { state: "unavailable" };
  }
  if (response.status === 404) return { state: "not-found" };
  if (!response.ok) return { state: "unavailable" };

  const body: unknown = await response.json().catch(() => null);
  const candidate = isRecord(body)
    ? isRecord(body.user)
      ? body.user
      : isRecord(body.profile)
        ? body.profile
        : body
    : null;
  if (!candidate) return { state: "unavailable" };
  const displayName = asString(candidate.displayName);
  const profileUsername = asString(candidate.username) ?? username;
  if (!displayName) return { state: "unavailable" };
  return {
    state: "found",
    profile: {
      displayName,
      username: profileUsername,
      avatarUrl: asString(candidate.avatarUrl),
      memberSince:
        asString(candidate.memberSince) ?? asString(candidate.createdAt),
      totalGivenPesewas: asNumber(candidate.totalGivenPesewas),
      badges: parseBadges(candidate.badges),
    },
  };
}
