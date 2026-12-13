import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Avatar } from "@/components/avatar";
import { SiteShell } from "@/components/ui";
import { formatDate, formatGhs } from "@/lib/format";
import { fetchPublicProfile } from "@/lib/users";

// Blocking route: the profile is fetched per request so an unknown
// username returns a real 404 instead of a streamed shell.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const result = await fetchPublicProfile(username);
  if (result.state !== "found") {
    return { title: "Profile not found · Star Legends" };
  }
  return {
    title: `${result.profile.displayName} (@${result.profile.username}) · Star Legends`,
    description: `${result.profile.displayName} on Star Legends Contributions.`,
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  await connection();
  const { username } = await params;
  const result = await fetchPublicProfile(username);

  if (result.state === "not-found") notFound();

  if (result.state === "unavailable") {
    return (
      <SiteShell>
        <h1 className="text-2xl font-semibold tracking-tight">
          This profile could not be loaded
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
          The service is unavailable right now. Please try again shortly.
        </p>
        <Link
          href="/leaderboard"
          className="mt-6 inline-block text-sm font-medium underline underline-offset-4"
        >
          Back to the leaderboard
        </Link>
      </SiteShell>
    );
  }

  const { profile } = result;
  const earnedBadges = profile.badges.filter((badge) => badge.earned);

  return (
    <SiteShell>
      <p className="text-sm font-medium">
        <Link href="/leaderboard" className="underline underline-offset-4">
          Back to the leaderboard
        </Link>
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Avatar
          displayName={profile.displayName}
          avatarUrl={profile.avatarUrl}
          size="lg"
        />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">
            {profile.displayName}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            @{profile.username}
            {profile.memberSince
              ? ` · Member since ${formatDate(profile.memberSince)}`
              : ""}
          </p>
        </div>
      </div>

      <section aria-labelledby="profile-total" className="mt-10">
        <h2 id="profile-total" className="sr-only">
          Total given
        </h2>
        {profile.totalGivenPesewas !== null ? (
          <p className="text-base text-zinc-600 dark:text-zinc-400">
            <span className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {formatGhs(profile.totalGivenPesewas)}
            </span>{" "}
            given across Star Legends causes
          </p>
        ) : (
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {profile.displayName} keeps their total private.
          </p>
        )}
      </section>

      <section aria-labelledby="profile-badges" className="mt-10">
        <h2
          id="profile-badges"
          className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
        >
          Badges
        </h2>
        {earnedBadges.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {earnedBadges.map((badge) => (
              <li
                key={badge.id}
                className="rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200"
              >
                {badge.label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            No badges yet.
          </p>
        )}
      </section>
    </SiteShell>
  );
}
