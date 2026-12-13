import Link from "next/link";
import { Suspense } from "react";
import { getOptionalUser } from "@/lib/users";
import { Logo } from "./brand";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

const navLinkClassName =
  "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-ink-soft transition hover:bg-sand hover:text-ink sm:px-4";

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
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Link href="/login" className={`${navLinkClassName} max-[419px]:hidden`}>
          Log in
        </Link>
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-ink px-4 text-sm font-bold text-cream transition hover:bg-ink-deep sm:px-5"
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
    <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
      <div className="relative mx-auto flex w-full max-w-6xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-8">
        <Link href="/" aria-label="Star Legends home" className="shrink-0 rounded-full">
          <Logo />
        </Link>
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          <Link href="/" className={navLinkClassName}>
            Contributions
          </Link>
          <Link href="/leaderboard" className={navLinkClassName}>
            Leaderboard
          </Link>
          <Link href="/me" className={navLinkClassName}>
            My space
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Suspense
            fallback={<span className="block h-11 w-28" aria-hidden="true" />}
          >
            <AuthNav />
          </Suspense>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
