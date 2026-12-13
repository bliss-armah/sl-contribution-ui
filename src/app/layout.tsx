import type { Metadata } from "next";
import { Fraunces, Public_Sans } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/brand";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
      className={`${fraunces.variable} ${publicSans.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="flex min-h-full flex-1 flex-col bg-cream font-sans text-ink">
          <SiteHeader />
          {children}
          <footer className="star-pattern mt-auto bg-ink text-cream">
            <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
              <div>
                <Logo tone="cream" />
                <p className="mt-4 max-w-sm text-sm leading-6 text-cream/75">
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
                      className="inline-block py-1 text-cream/60 hover:text-gold-bright"
                    >
                      Admin
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
            <div className="border-t border-cream/15">
              <p className="mx-auto w-full max-w-6xl px-5 py-5 text-xs text-cream/60 sm:px-8">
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
