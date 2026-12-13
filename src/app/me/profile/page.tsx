import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  AvatarUpload,
  PasswordForm,
  ProfileForm,
} from "@/components/profile-forms";
import { SiteShell } from "@/components/ui";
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
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          The service is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }

  const { user } = session;
  return (
    <>
      <p className="text-sm font-medium">
        <Link href="/me" className="underline underline-offset-4">
          Back to my space
        </Link>
      </p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        Profile
      </h1>
      <p className="mt-3 text-base leading-7 text-zinc-600 dark:text-zinc-400">
        Signed in as {user.email}.
      </p>

      <section aria-labelledby="profile-details" className="mt-10">
        <h2
          id="profile-details"
          className="text-lg font-semibold tracking-tight"
        >
          Your details
        </h2>
        <div className="mt-5">
          <ProfileForm user={user} />
        </div>
      </section>

      <section
        aria-labelledby="profile-avatar"
        className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800"
      >
        <h2 id="profile-avatar" className="text-lg font-semibold tracking-tight">
          Avatar
        </h2>
        <div className="mt-5">
          <AvatarUpload user={user} />
        </div>
      </section>

      <section
        aria-labelledby="profile-password"
        className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800"
      >
        <h2
          id="profile-password"
          className="text-lg font-semibold tracking-tight"
        >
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
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Loading your profile…
          </p>
        }
      >
        <Profile />
      </Suspense>
    </SiteShell>
  );
}
