"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "./avatar";

/**
 * Signed-in header menu: avatar + display name opening My space,
 * Profile and Log out. Only display data is passed in; the session
 * token stays in the httpOnly cookie.
 */
export function UserMenu({
  displayName,
  avatarUrl,
}: {
  displayName: string;
  avatarUrl: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on navigation (the layout persists across pages): adjust
  // state during render when the pathname changes.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/users/logout", { method: "POST" });
    } finally {
      setOpen(false);
      setBusy(false);
      router.push("/");
      router.refresh();
    }
  }

  const itemClassName =
    "flex min-h-11 w-full items-center px-4 py-2.5 text-left text-sm font-semibold text-ink hover:bg-sand";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper py-1 pl-1 pr-3 transition hover:border-gold-line hover:bg-sand"
      >
        <Avatar displayName={displayName} avatarUrl={avatarUrl} size="sm" />
        <span className="hidden max-w-28 truncate text-sm font-semibold min-[480px]:block sm:max-w-40">
          {displayName}
        </span>
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-2 w-52 overflow-hidden rounded-2xl border border-line bg-paper py-1.5 shadow-lift"
        >
          <Link href="/me" role="menuitem" className={itemClassName}>
            My space
          </Link>
          <Link href="/me/profile" role="menuitem" className={itemClassName}>
            Profile
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={logout}
            disabled={busy}
            className={`${itemClassName} disabled:opacity-50`}
          >
            {busy ? "Logging out…" : "Log out"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
