import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/brand";
import { MotionProvider } from "@/components/motion";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Star Legends Contributions",
  description:
    "The private contribution space for Star Legends old school members. Support projects and fellow members by mobile money or card.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="flex min-h-full flex-1 flex-col bg-cream font-sans text-ink">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-on-accent"
          >
            Skip to content
          </a>
          <MotionProvider>
            <SiteHeader />
            {children}
          </MotionProvider>
          <footer className="mt-auto border-t border-line">
            <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
              <div>
                <Logo />
                <p className="mt-4 max-w-[260px] text-[15px] leading-[1.55] text-ink-soft">
                  Our private contribution space for old school members.
                  Support projects and fellow members, and watch each
                  goal move closer, together.
                </p>
              </div>
              <nav aria-label="Explore">
                <p className="text-[15px] font-semibold text-ink">Explore</p>
                <ul className="mt-3 space-y-0 text-[15px]">
                  <li>
                    <Link href="/" className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-ink">
                      Active contributions
                    </Link>
                  </li>
                  <li>
                    <Link href="/leaderboard" className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-ink">
                      Leaderboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/me" className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-ink">
                      My space
                    </Link>
                  </li>
                </ul>
              </nav>
              <nav aria-label="Policies">
                <p className="text-[15px] font-semibold text-ink">Policies</p>
                <ul className="mt-3 space-y-0 text-[15px]">
                  <li>
                    <Link href="/terms" className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-ink">
                      Terms
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-ink">
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link href="/refund-policy" className="inline-flex min-h-11 items-center text-ink-soft transition-colors hover:text-ink">
                      Refund Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin" className="inline-flex min-h-11 items-center text-faint transition-colors hover:text-ink">
                      Admin
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
            <div className="border-t border-line">
              <p className="mx-auto w-full max-w-6xl px-5 py-6 text-sm text-faint sm:px-8">
                © 2026 Star Legends Contributions. Contributions are
                keep-what-you-raise: money raised goes to the project or member even if
                the target is not reached.
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
