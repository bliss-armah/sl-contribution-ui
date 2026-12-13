import type { Metadata } from "next";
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
    "Support a cause by contributing any amount toward its goal, paid securely by mobile money or card.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="flex min-h-full flex-1 flex-col bg-cream font-sans text-ink">
          <MotionProvider>
            <SiteHeader />
            {children}
          </MotionProvider>
          <footer className="grain star-pattern mt-auto bg-ink-fixed text-cream-fixed">
            <div aria-hidden="true" className="kente-rule h-1" />
            <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
              <div>
                <Logo tone="cream" />
                <p className="mt-4 max-w-sm text-sm leading-6 text-cream-fixed/75">
                  Ghana-first community contributions. Give any amount by
                  mobile money or card, and watch a cause reach its goal,
                  cedi by cedi.
                </p>
              </div>
              <nav aria-label="Explore">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-bright">
                  Explore
                </p>
                <ul className="mt-4 space-y-2.5 text-sm font-medium">
                  <li>
                    <Link href="/" className="inline-block py-1 hover:text-gold-bright">
                      Active contributions
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/leaderboard"
                      className="inline-block py-1 hover:text-gold-bright"
                    >
                      Leaderboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/me" className="inline-block py-1 hover:text-gold-bright">
                      My space
                    </Link>
                  </li>
                </ul>
              </nav>
              <nav aria-label="Policies">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-bright">
                  Policies
                </p>
                <ul className="mt-4 space-y-2.5 text-sm font-medium">
                  <li>
                    <Link href="/terms" className="inline-block py-1 hover:text-gold-bright">
                      Terms
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/privacy"
                      className="inline-block py-1 hover:text-gold-bright"
                    >
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/refund-policy"
                      className="inline-block py-1 hover:text-gold-bright"
                    >
                      Refund Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admin"
                      className="inline-block py-1 text-cream-fixed/60 hover:text-gold-bright"
                    >
                      Admin
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
            <div className="border-t border-cream-fixed/15">
              <p className="mx-auto w-full max-w-6xl px-5 py-5 text-xs text-cream-fixed/60 sm:px-8">
                Star Legends Contributions. Contributions are
                keep-what-you-raise: money raised goes to the cause even if
                the target is not reached.
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
