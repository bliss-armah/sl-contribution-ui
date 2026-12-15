import Link from "next/link";

/** Prev/next links for offset-paginated admin lists. */
export function Pagination({
  basePath,
  total,
  limit,
  offset,
  extraParams = {},
}: {
  basePath: string;
  total: number;
  limit: number;
  offset: number;
  extraParams?: Record<string, string>;
}) {
  if (total <= limit) return null;
  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + limit, total);
  const href = (nextOffset: number) => {
    const params = new URLSearchParams(extraParams);
    if (nextOffset > 0) params.set("offset", String(nextOffset));
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  };
  const linkClass =
    "inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 py-2 text-sm font-medium";
  const disabledClass =
    "inline-flex min-h-11 items-center rounded-full border border-line px-4 py-2 text-sm font-medium text-faint";
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex gap-2">
        {offset > 0 ? (
          <Link href={href(Math.max(0, offset - limit))} className={linkClass}>
            Previous
          </Link>
        ) : (
          <span className={disabledClass} aria-disabled="true">
            Previous
          </span>
        )}
        {offset + limit < total ? (
          <Link href={href(offset + limit)} className={linkClass}>
            Next
          </Link>
        ) : (
          <span className={disabledClass} aria-disabled="true">
            Next
          </span>
        )}
      </div>
    </div>
  );
}

/** Parse a non-negative integer offset from search params. */
export function parseOffset(value: string | string[] | undefined): number {
  const parsed = Number.parseInt(
    Array.isArray(value) ? (value[0] ?? "") : (value ?? ""),
    10,
  );
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}
