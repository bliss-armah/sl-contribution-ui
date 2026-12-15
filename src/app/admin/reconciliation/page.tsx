import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { LogoutButton } from "@/components/logout-button";
import { ReconciliationView } from "@/components/reconciliation-report";
import { SiteShell } from "@/components/ui";
import { fetchReconciliation } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";

async function Reconciliation() {
  const session = await requireAdmin();

  const header = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">
            Reconciliation
          </h1>
          <p className="mt-1 text-sm text-muted">
            Local contribution records compared with Paystack transactions.
          </p>
        </div>
        <LogoutButton />
      </div>
      <AdminNav current="/admin/reconciliation" />
    </>
  );

  if (session.apiDown) {
    return (
      <>
        {header}
        <p className="mt-8 text-base leading-7 text-ink-soft">
          The service is unavailable right now. Please try again shortly.
        </p>
      </>
    );
  }

  const report = await fetchReconciliation(session.token);
  return (
    <>
      {header}
      <ReconciliationView initial={report} />
    </>
  );
}

export default function AdminReconciliationPage() {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base text-ink-soft">Loading…</p>
        }
      >
        <Reconciliation />
      </Suspense>
    </SiteShell>
  );
}
