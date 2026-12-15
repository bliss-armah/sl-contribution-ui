"use client";

import Link from "next/link";
import { EmptyState } from "@/components/brand";
import {
  SiteShell,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <SiteShell>
      <EmptyState
        title="Something went wrong"
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={reset} className={primaryButtonClassName}>
              Try again
            </button>
            <Link href="/" className={secondaryButtonClassName}>
              Back to all contributions
            </Link>
          </div>
        }
      >
        <p>
          We could not load this page. Check your connection and try again.
        </p>
      </EmptyState>
    </SiteShell>
  );
}
