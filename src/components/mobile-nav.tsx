"use client";

/**
 * Mobile menu, adapted from the sprintelex.com redesign: grey round
 * button opening a full-screen sheet with large semibold links and
 * an ink pill at the bottom. Auth links stay reachable here.
 */
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./brand";
import { EASE } from "./motion";

type NavMode = "guest" | "user" | "admin";

const BASE_LINKS = [
  { href: "/", label: "Contributions" },
  { href: "/leaderboard", label: "Leaderboard" },
] as const;

const MODE_CONFIG = {
  guest: {
    links: [...BASE_LINKS, { href: "/me", label: "My space" }, { href: "/login", label: "Log in" }],
    cta: { href: "/register", label: "Create your account" },
  },
  user: {
    links: [...BASE_LINKS, { href: "/me", label: "My space" }],
    cta: { href: "/me/profile", label: "Edit profile" },
  },
  admin: {
    links: [...BASE_LINKS],
    cta: { href: "/admin", label: "Admin dashboard" },
  },
} as const;

function subscribeNoop() {
  return () => {};
}

export function MobileNav({ mode = "guest" }: { mode?: NavMode }) {
  const { links, cta } = MODE_CONFIG[mode];
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink"
      >
        {open ? (
          <X aria-hidden="true" className="h-5 w-5" />
        ) : (
          <Menu aria-hidden="true" className="h-5 w-5" />
        )}
      </button>
      {mounted ? createPortal(
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="fixed inset-0 z-[60] flex flex-col bg-cream"
          >
            <div className="flex h-[68px] shrink-0 items-center justify-between px-5">
              <Link
                href="/"
                aria-label="Star Legends home"
                onClick={() => setOpen(false)}
              >
                <Logo />
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                autoFocus
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex flex-col gap-1 px-5 pt-4">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-4 text-[20px] font-semibold tracking-[-0.01em] text-ink hover:bg-paper"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
              <Link
                href={cta.href}
                onClick={() => setOpen(false)}
                className="flex h-14 items-center justify-center rounded-full bg-accent text-[16px] font-semibold text-on-accent transition-colors hover:bg-accent-hover"
              >
                {cta.label}
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>,
        document.body,
      ) : null}
    </div>
  );
}
