import Link from "next/link";
import { Suspense } from "react";
import { getAdminToken } from "@/lib/auth";
import { getOptionalUser } from "@/lib/users";
import { Logo } from "./brand";
import { HeaderShell } from "./header-shell";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

const navLinkClassName =
  "inline-flex min-h-11 items-center whitespace-nowrap px-2 text-[15px] font-medium text-ink-soft transition-colors hover:text-ink sm:px-3";

async function AuthNav() {
  const user = await getOptionalUser();
  if (user) {
    return (
      <>
        <UserMenu displayName={user.displayName} avatarUrl={user.avatarUrl} />
        <MobileNav mode="user" />
      </>
    );
  }
  const adminToken = await getAdminToken();
  if (adminToken) {
    return (
      <>
        <Link
          href="/admin"
          className="inline-flex h-11 items-center whitespace-nowrap rounded-full bg-accent px-5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover sm:px-6"
        >
          Admin
        </Link>
        <MobileNav mode="admin" />
      </>
    );
  }
  return (
    <>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <Link href="/login" className={`${navLinkClassName} max-[419px]:hidden`}>
          Log in
        </Link>
        <Link
          href="/register"
          className="inline-flex h-11 items-center whitespace-nowrap rounded-full bg-accent px-5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover sm:px-6"
        >
          Register
        </Link>
      </div>
      <MobileNav mode="guest" />
    </>
  );
}

export function SiteHeader() {
  return (
    <HeaderShell>
      <Link href="/" aria-label="Star Legends home" className="inline-flex min-h-11 shrink-0 items-center rounded-full">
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
      </div>
    </HeaderShell>
  );
}
