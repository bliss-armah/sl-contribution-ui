import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="flex min-h-full flex-1 flex-col bg-white font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
          <SiteHeader />
          {children}
          <footer className="border-t border-zinc-200 dark:border-zinc-800">
            <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-5 text-sm text-zinc-500 dark:text-zinc-400 sm:px-6">
              <span>Star Legends</span>
              <Link href="/terms" className="underline-offset-4 hover:underline">
                Terms
              </Link>
              <Link
                href="/privacy"
                className="underline-offset-4 hover:underline"
              >
                Privacy
              </Link>
              <Link
                href="/refund-policy"
                className="underline-offset-4 hover:underline"
              >
                Refund Policy
              </Link>
              <Link
                href="/admin"
                className="ml-auto text-zinc-400 underline-offset-4 hover:underline dark:text-zinc-500"
              >
                Admin
              </Link>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
