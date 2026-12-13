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
          <h1 className="text-2xl font-semibold tracking-tight">Audit log</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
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
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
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
        <p className="mt-8 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Could not load the audit log right now. Please try again shortly.
        </p>
      ) : page.entries.length === 0 ? (
        <p className="mt-8 border-t border-zinc-200 pt-8 text-base leading-7 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          No audit entries yet.
        </p>
      ) : (
        <>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  <th scope="col" className="px-4 py-3 font-medium">Actor</th>
                  <th scope="col" className="px-4 py-3 font-medium">Action</th>
                  <th scope="col" className="px-4 py-3 font-medium">Target</th>
                  <th scope="col" className="px-4 py-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {page.entries.map((entry) => (
                  <tr key={entry.id} className="align-top">
                    <td className="break-all px-4 py-3">
                      {entry.actorEmail ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium">
                        {entry.action.replace(/[._]/g, " ")}
                      </span>
                      <span className="block font-mono text-[12px] text-zinc-500 dark:text-zinc-400">
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {entry.targetType ? (
                        <>
                          <span>{entry.targetType.replace(/_/g, " ")}</span>
                          {entry.targetId ? (
                            <code className="block break-all font-mono text-[12px] text-zinc-500 dark:text-zinc-400">
                              {entry.targetId}
                            </code>
                          ) : null}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-zinc-500 dark:text-zinc-400">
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
          <p className="text-base text-zinc-600 dark:text-zinc-400">Loading…</p>
        }
      >
        <Audit searchParams={searchParams} />
      </Suspense>
    </SiteShell>
  );
}
