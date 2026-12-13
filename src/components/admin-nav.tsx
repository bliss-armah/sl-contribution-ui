import Link from "next/link";

const LINKS = [
  { href: "/admin", label: "Campaigns" },
  { href: "/admin/new", label: "New" },
  { href: "/admin/refunds", label: "Refunds" },
  { href: "/admin/reconciliation", label: "Reconciliation" },
  { href: "/admin/audit", label: "Audit" },
] as const;

export type AdminSection = (typeof LINKS)[number]["href"];

/** Admin section nav, shown on every admin page. */
export function AdminNav({ current }: { current: AdminSection }) {
  return (
    <nav aria-label="Admin" className="mt-6">
      <ul className="flex flex-wrap gap-2">
        {LINKS.map((link) => {
          const active = link.href === current;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-block rounded-lg border px-3.5 py-2 text-sm font-medium ${
                  active
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                    : "border-zinc-300 text-zinc-900 dark:border-zinc-700 dark:text-zinc-50"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
