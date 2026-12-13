"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { StarMark } from "@/components/brand";
import {
  SiteShell,
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from "@/components/ui";
import { parseApiError } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(parseApiError(body, "Login failed. Please try again.").message);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("The service is unavailable right now. Please try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteShell>
      <div className="star-pattern mx-auto w-full max-w-md rounded-3xl border border-line bg-paper p-7 shadow-lift sm:p-9">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink-fixed text-gold-bright">
          <StarMark className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight">Admin login</h1>
        <p className="mt-3 text-base leading-7 text-ink-soft">For the Star Legends team only.</p>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
          <div>
            <label htmlFor="email" className={labelClassName}>
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${inputClassName} mt-1.5`}
            />
          </div>
          <div>
            <label htmlFor="password" className={labelClassName}>
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClassName} mt-1.5`}
            />
          </div>
          {error ? (
            <p
              role="alert"
              className="rounded-2xl border border-red/20 bg-red-bg px-4 py-3 text-sm font-medium text-red"
            >
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={busy} className={`${primaryButtonClassName} w-full`}>
            {busy ? "Logging in…" : "Log in"}
          </button>
        </form>
      </div>
    </SiteShell>
  );
}
