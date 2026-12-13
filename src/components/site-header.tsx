import Link from "next/link";
import { Suspense } from "react";
import { getOptionalUser } from "@/lib/users";
import { UserMenu } from "./user-menu";

const navLinkClassName =
  "text-sm font-medium text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300";

/**
 * Auth slot of the header. Reads the user cookie and verifies it
 * against GET /users/me server-side; streams in behind Suspense so the
 * rest of the shell prerenders (Cache Components). If the API is down
 * or the cookie is rejected, the signed-out links show.
 */
async function AuthNav() {
  const user = await getOptionalUser();
  if (!user) {
    return (
      <div className="flex items-center gap-4">
        <Link href="/login" className={navLinkClassName}>
          Log in
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900"
        >
          Register
        </Link>
      </div>
    );
  }
  return <UserMenu displayName={user.displayName} avatarUrl={user.avatarUrl} />;
}

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 sm:px-6">
        <Link href="/" className="text-base font-semibold tracking-tight">
          Star Legends
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4">
          <Link href="/" className={navLinkClassName}>
            Contributions
          </Link>
          <Link href="/leaderboard" className={navLinkClassName}>
            Leaderboard
          </Link>
        </nav>
        <div className="ml-auto">
          <Suspense
            fallback={<span className="block h-9 w-24" aria-hidden="true" />}
          >
            <AuthNav />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
