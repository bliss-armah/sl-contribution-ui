import Link from "next/link";
import { Suspense } from "react";
import { getOptionalUser } from "@/lib/users";
import { Logo } from "./brand";
import { HeaderShell } from "./header-shell";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

const navLinkClassName =
  "inline-flex min-h-11 items-center whitespace-nowrap px-2 text-[15px] font-medium text-ink-soft transition-colors hover:text-ink sm:px-3";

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
          className="inline-flex h-10 items-center whitespace-nowrap rounded-full bg-gold-bright px-5 text-sm font-semibold text-ink-fixed transition-colors hover:bg-[#d9a404] sm:px-6"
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
    <HeaderShell>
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
    </HeaderShell>
  );
}
