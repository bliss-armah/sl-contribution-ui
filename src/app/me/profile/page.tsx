import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import {
  AvatarUpload,
  PasswordForm,
  ProfileForm,
} from "@/components/profile-forms";
import { SiteShell } from "@/components/ui";
import { formatDateShort } from "@/lib/format";
import { requireUser } from "@/lib/users";

export const metadata: Metadata = {
  title: "Profile · Star Legends",
  robots: { index: false },
};

async function Profile() {
  const session = await requireUser("/me/profile");

  if (session.apiDown) {
    return (
      <>
        <h1 className="text-[32px] font-semibold tracking-[-0.02em]">Profile</h1>
        <p className="mt-4 text-base leading-7 text-ink-soft">
          The service is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }

  const { user } = session;
  return (
    <>
      <Link
        href="/me"
        className="inline-flex min-h-11 items-center text-sm font-medium text-ink-soft underline underline-offset-4"
      >
        Back to my space
      </Link>
      <div className="mt-2 flex items-center gap-4">
        <Avatar
          displayName={user.displayName}
          avatarUrl={user.avatarUrl}
          size="lg"
        />
        <div className="min-w-0">
          <h1 className="truncate text-[32px] font-semibold tracking-[-0.02em] md:text-[40px]">
            Edit profile
          </h1>
          <p className="truncate text-[15px] text-ink-soft">@{user.username}</p>
          <p className="mt-1.5 inline-flex rounded-full bg-paper px-3 py-1 text-[13px] font-semibold text-ink-soft">
            Member since {formatDateShort(user.createdAt)}
          </p>
          <Link
            href={`/u/${encodeURIComponent(user.username)}`}
            className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
          >
            View public profile
          </Link>
        </div>
      </div>

      <section
        aria-labelledby="profile-details"
        className="mt-6 rounded-[2rem] bg-paper p-6 shadow-card sm:p-8"
      >
        <h2 id="profile-details" className="text-xl font-semibold tracking-tight">
          Details
        </h2>
        <div className="mt-5">
          <ProfileForm user={user} />
        </div>
      </section>

      <section
        aria-labelledby="profile-avatar"
        className="mt-6 rounded-[2rem] bg-paper p-6 shadow-card sm:p-8"
      >
        <h2 id="profile-avatar" className="text-xl font-semibold tracking-tight">
          Photo
        </h2>
        <div className="mt-5">
          <AvatarUpload user={user} />
        </div>
      </section>

      <section
        aria-labelledby="profile-password"
        className="mt-6 rounded-[2rem] bg-paper p-6 shadow-card sm:p-8"
      >
        <h2 id="profile-password" className="text-xl font-semibold tracking-tight">
          Password
        </h2>
        <div className="mt-5 max-w-sm">
          <PasswordForm />
        </div>
      </section>
    </>
  );
}

export default function ProfilePage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base leading-7 text-ink-soft">
            Loading your profile…
          </p>
        }
      >
        <Profile />
      </Suspense>
    </SiteShell>
  );
}
