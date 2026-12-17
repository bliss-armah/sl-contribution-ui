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
  metadataBase: new URL("https://starlegends.org"),
  title: "Star Legends Contributions",
  description:
    "The private contribution space for Star Legends old school members. Support projects and fellow members by mobile money or card.",
  openGraph: {
    title: "Star Legends Contributions",
    description:
      "For the old school, by the old school. Support a project or a fellow member with any amount by mobile money or card.",
    url: "https://starlegends.org",
    siteName: "Star Legends",
    type: "website",
    images: [
      {
        url: "https://iyoigzaozvtdvdrqdicb.supabase.co/functions/v1/api/uploads/campaigns/d44d0a0e7722e8ab48795a15e895ea76.webp",
        width: 2048,
        height: 1152,
        alt: "Star Legends old school members together",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Star Legends Contributions",
    description:
      "For the old school, by the old school. Support a project or a fellow member with any amount by mobile money or card.",
    images: [
      "https://iyoigzaozvtdvdrqdicb.supabase.co/functions/v1/api/uploads/campaigns/d44d0a0e7722e8ab48795a15e895ea76.webp",
    ],
  },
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
          <MotionProvider>
            <SiteHeader />
            {children}
          </MotionProvider>
          <footer className="mt-auto border-t border-line">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <Logo />
                <p className="hidden max-w-[300px] text-sm leading-[1.5] text-ink-soft lg:block">
                  Our private contribution space for old school members.
                </p>
              </div>
              <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
                <Link href="/" className="py-1 text-ink-soft transition-colors hover:text-ink">
                  Active contributions
                </Link>
                <Link href="/leaderboard" className="py-1 text-ink-soft transition-colors hover:text-ink">
                  Leaderboard
                </Link>
                <Link href="/me" className="py-1 text-ink-soft transition-colors hover:text-ink">
                  My space
                </Link>
                <Link href="/terms" className="py-1 text-ink-soft transition-colors hover:text-ink">
                  Terms
                </Link>
                <Link href="/privacy" className="py-1 text-ink-soft transition-colors hover:text-ink">
                  Privacy
                </Link>
                <Link href="/refund-policy" className="py-1 text-ink-soft transition-colors hover:text-ink">
                  Refund Policy
                </Link>
                <Link href="/admin" className="py-1 text-faint transition-colors hover:text-ink">
                  Admin
                </Link>
              </nav>
            </div>
            <div className="border-t border-line">
              <p className="mx-auto w-full max-w-6xl px-5 py-4 text-sm text-faint sm:px-8">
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
