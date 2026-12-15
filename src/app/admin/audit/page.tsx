import { Suspense } from "react";
import { AdminNav } from "@/components/admin-nav";
import { LogoutButton } from "@/components/logout-button";
import { Pagination, parseOffset } from "@/components/pagination";
import { SiteShell } from "@/components/ui";
import { fetchAuditPage } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";

const PAGE_LIMIT = 50;

async function Audit({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const offset = parseOffset(params.offset);

  const header = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold sm:text-[32px] tracking-[-0.02em]">Audit log</h1>
          <p className="mt-1 text-sm text-muted">
            Who did what, newest first. Includes contact reveals, refund
            decisions and the contributions switch.
          </p>
        </div>
        <LogoutButton />
      </div>
      <AdminNav current="/admin/audit" />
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

  const page = await fetchAuditPage(session.token, {
    limit: PAGE_LIMIT,
    offset,
  });

  return (
    <>
      {header}
      {page === null ? (
        <p className="mt-8 text-base leading-7 text-ink-soft">
          Could not load the audit log right now. Please try again shortly.
        </p>
      ) : page.entries.length === 0 ? (
        <p className="mt-8 border-t border-line pt-8 text-base leading-7 text-ink-soft">
          No audit entries yet.
        </p>
      ) : (
        <>
          <div className="mt-8 overflow-x-auto rounded-[1.5rem] sm:rounded-[2rem] bg-paper shadow-card">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-sand text-muted">
                  <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">Actor</th>
                  <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">Action</th>
                  <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">Target</th>
                  <th scope="col" className="px-3 py-2.5 sm:px-4 sm:py-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {page.entries.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="break-all px-3 py-2.5 sm:px-4 sm:py-3">
                      {entry.actorEmail ?? "—"}
                    </td>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                      <span className="font-medium">
                        {entry.action.replace(/[._]/g, " ")}
                      </span>
                      <span className="block font-mono text-[12px] text-muted">
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                      {entry.targetType ? (
                        <>
                          <span>{entry.targetType.replace(/_/g, " ")}</span>
                          {entry.targetId ? (
                            <code className="block break-all font-mono text-[12px] text-muted">
                              {entry.targetId}
                            </code>
                          ) : null}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 sm:px-4 sm:py-3 text-muted">
                      {formatDateTime(entry.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            basePath="/admin/audit"
            total={page.total}
            limit={page.limit}
            offset={page.offset}
          />
        </>
      )}
    </>
  );
}

export default function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SiteShell>
      <Suspense
        fallback={
          <p className="text-base text-ink-soft">Loading…</p>
        }
      >
        <Audit searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
