import Link from "next/link";
import { SiteShell } from "@/components/ui";

export default function NotFound() {
  return (
    <SiteShell>
      <h1 className="text-2xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
        This page does not exist, or the contribution is not public.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block text-sm font-medium underline underline-offset-4"
      >
        Back to all contributions
      </Link>
    </SiteShell>
  );
}
