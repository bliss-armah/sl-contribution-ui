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
                className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "border-ink bg-ink text-cream"
                    : "border-line bg-paper text-ink-soft hover:border-accent hover:text-ink"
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
