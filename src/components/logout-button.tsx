"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className="-ml-2 inline-flex min-h-11 items-center rounded-full px-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-sand hover:text-ink disabled:opacity-50 sm:ml-0 sm:px-4"
    >
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
