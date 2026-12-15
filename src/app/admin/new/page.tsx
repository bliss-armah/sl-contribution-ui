import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { NewCampaignForm } from "@/components/new-campaign-form";
import { SiteShell } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";

async function NewCampaign() {
  const session = await requireAdmin();

  if (session.apiDown) {
    return (
      <>
        <h1 className="text-[32px] font-semibold tracking-[-0.02em]">
          New contribution
        </h1>
        <p className="mt-8 text-base leading-7 text-ink-soft">
          The service is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }

  return (
    <>
      <Link
        href="/admin"
        className="inline-flex min-h-11 items-center text-sm font-medium text-muted underline-offset-4 hover:underline"
      >
        Back to contributions
      </Link>
      <h1 className="mt-3 text-[32px] font-semibold tracking-[-0.02em]">
        New contribution
      </h1>
      <AdminNav current="/admin/new" />
      <NewCampaignForm />
    </>
  );
}

export default function NewCampaignPage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base text-ink-soft">Loading…</p>
        }
      >
        <NewCampaign />
      </Suspense>
    </SiteShell>
  );
}
