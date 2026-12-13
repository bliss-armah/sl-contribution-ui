import Link from "next/link";
import { EmptyState } from "@/components/brand";
import { SiteShell, primaryButtonClassName } from "@/components/ui";

export default function NotFound() {
  return (
    <SiteShell>
      <EmptyState
        title="Page not found"
        action={
          <Link href="/" className={primaryButtonClassName}>
            Back to all contributions
          </Link>
        }
      >
        <p>
          This page does not exist, or the contribution is not public. The
          star you are looking for may have moved.
        </p>
      </EmptyState>
    </SiteShell>
  );
}
