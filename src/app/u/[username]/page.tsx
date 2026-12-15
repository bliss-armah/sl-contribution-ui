import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Avatar } from "@/components/avatar";
import { Eyebrow, StarMark } from "@/components/brand";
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
        <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">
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
        <Link href="/leaderboard" className="inline-block py-1.5 underline underline-offset-4">
          Back to the leaderboard
        </Link>
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[1.75rem] bg-ink-fixed px-5 py-6 sm:mt-8 sm:gap-5 sm:rounded-[2rem] sm:px-6 sm:py-8 text-cream-fixed shadow-lift sm:px-8">
        <Avatar
          displayName={profile.displayName}
          avatarUrl={profile.avatarUrl}
          size="xl"
        />
        <div className="min-w-0">
          <Eyebrow tone="dark">Contributor</Eyebrow>
          <h1 className="mt-2 truncate text-[28px] font-semibold tracking-[-0.02em] sm:text-[32px] md:text-[40px]">
            {profile.displayName}
          </h1>
          <p className="mt-2 text-sm font-medium text-cream-fixed/75">
            @{profile.username}
            {profile.memberSince
              ? ` · Member since ${formatDate(profile.memberSince)}`
              : ""}
          </p>
        </div>
      </div>

      <section aria-labelledby="profile-total" className="mt-8 sm:mt-10">
        <h2 id="profile-total" className="sr-only">
          Total given
        </h2>
        {profile.totalGivenPesewas !== null ? (
          <p className="rounded-[1.75rem] bg-paper px-5 py-5 sm:rounded-[2rem] sm:px-6 sm:py-6 text-base text-ink-soft shadow-card">
            <span className="text-[32px] font-semibold sm:text-4xl tracking-[-0.02em] text-ink">
              {formatGhs(profile.totalGivenPesewas)}
            </span>{" "}
            given across Star Legends causes
          </p>
        ) : (
          <p className="text-base leading-7 text-ink-soft">
            {profile.displayName} keeps their total private.
          </p>
        )}
      </section>

      <section aria-labelledby="profile-badges" className="mt-8 sm:mt-10">
        <h2
          id="profile-badges"
          className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-deep"
        >
          Badges
        </h2>
        {earnedBadges.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {earnedBadges.map((badge) => (
              <li
                key={badge.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent-line bg-accent-bg px-3.5 py-1.5 text-sm font-semibold text-accent-deep"
              >
                <StarMark className="h-3.5 w-3.5 text-accent-deep" />
                {badge.label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-base leading-7 text-ink-soft">
            No badges yet.
          </p>
        )}
      </section>
    </SiteShell>
  );
}
