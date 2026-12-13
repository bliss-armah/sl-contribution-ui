"use client";

/**
 * Mobile menu, adapted from the sprintelex.com redesign: grey round
 * button opening a full-screen sheet with large semibold links and
 * a gold pill at the bottom. Auth links stay reachable here.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./brand";
import { EASE } from "./motion";

const LINKS = [
  { href: "/", label: "Contributions" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/me", label: "My space" },
  { href: "/login", label: "Log in" },
] as const;

export function MobileNav() {
  const [open, setOpen] = useState(false);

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
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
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
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex flex-col gap-1 px-5 pt-4">
              {LINKS.map((link) => (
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
            <div className="mt-auto px-5 pb-10">
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="flex h-14 items-center justify-center rounded-full bg-gold-bright text-[16px] font-semibold text-ink-fixed transition-colors hover:bg-[#d9a404]"
              >
                Create your account
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
