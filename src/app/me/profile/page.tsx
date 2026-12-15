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
        <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">Profile</h1>
        <p className="mt-4 text-base leading-7 text-ink-soft">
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
      <h1 className="mt-3 text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em] md:text-[40px]">
        Profile
      </h1>
      <p className="mt-3 text-base leading-7 text-ink-soft">
        Signed in as {user.email}.
      </p>

      <section aria-labelledby="profile-details" className="mt-8 rounded-[1.75rem] bg-paper p-5 shadow-card sm:mt-10 sm:rounded-[2rem] sm:p-8">
        <h2
          id="profile-details"
          className="text-2xl font-semibold tracking-tight"
        >
          Your details
        </h2>
        <div className="mt-5">
          <ProfileForm user={user} />
        </div>
      </section>

      <section
        aria-labelledby="profile-avatar"
        className="mt-6 rounded-[1.75rem] bg-paper p-5 shadow-card sm:mt-8 sm:rounded-[2rem] sm:p-8"
      >
        <h2 id="profile-avatar" className="text-2xl font-semibold tracking-tight">
          Avatar
        </h2>
        <div className="mt-5">
          <AvatarUpload user={user} />
        </div>
      </section>

      <section
        aria-labelledby="profile-password"
        className="mt-6 rounded-[1.75rem] bg-paper p-5 shadow-card sm:mt-8 sm:rounded-[2rem] sm:p-8"
      >
        <h2
          id="profile-password"
          className="text-2xl font-semibold tracking-tight"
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
