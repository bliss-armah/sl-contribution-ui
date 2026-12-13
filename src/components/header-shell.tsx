"use client";

/**
 * Sticky glass header shell, adapted from the sprintelex.com
 * redesign SiteHeader: white/90 (dark #070B12/90) backdrop-blur-xl,
 * shrinks 68px to 56px and gains a hairline + soft shadow on scroll.
 * Server-rendered nav/auth children pass through untouched.
 */
import { useEffect, useState, type ReactNode } from "react";

export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-glass backdrop-blur-xl transition-all duration-300 ${
        scrolled
          ? "border-line shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
          : "border-transparent"
      }`}
    >
      <div
        className={`relative mx-auto flex w-full max-w-6xl items-center gap-2 px-5 transition-all duration-300 sm:gap-3 sm:px-8 ${
          scrolled ? "h-[56px]" : "h-[68px]"
        }`}
      >
        {children}
      </div>
    </header>
  );
}
