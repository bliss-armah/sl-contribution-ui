import type { Metadata } from "next";
import { Suspense } from "react";
import { ContributionCallback } from "@/components/contribution-callback";
import { SiteShell } from "@/components/ui";

export const metadata: Metadata = {
  title: "Payment confirmation · Star Legends",
  robots: { index: false, follow: false },
};

export default function ContributeCallbackPage() {
  return (
    <SiteShell>
      {/* useSearchParams needs a Suspense boundary; the fallback is the
          same honest "checking" state the client starts in. */}
      <Suspense
        fallback={
          <p className="text-base text-zinc-600 dark:text-zinc-400">
            Confirming your payment…
          </p>
        }
      >
        <ContributionCallback />
      </Suspense>
    </SiteShell>
  );
}
