"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { secondaryButtonClassName } from "./ui";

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
      className={secondaryButtonClassName}
    >
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
