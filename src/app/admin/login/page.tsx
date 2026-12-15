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
      <div className="mx-auto w-full max-w-md rounded-[1.75rem] bg-paper p-6 shadow-lift sm:rounded-[2rem] sm:p-9">
        <span className="inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-ink-fixed text-cream-fixed">
          <StarMark className="h-5 w-5 sm:h-6 sm:w-6" />
        </span>
        <h1 className="mt-4 text-[28px] sm:mt-5 font-semibold sm:text-[32px] tracking-[-0.02em]">Admin login</h1>
        <p className="mt-2 text-[15px] leading-6 sm:mt-3 sm:text-base sm:leading-7 text-ink-soft">For the Star Legends team only.</p>
        <form onSubmit={submit} className="mt-6 flex flex-col gap-4 sm:mt-8 sm:gap-5">
          <div>
            <label htmlFor="email" className={labelClassName}>
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="you@example.com"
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
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder="Your password"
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
          <button type="submit" disabled={busy} className={`${primaryButtonClassName} mt-1 min-h-[52px] w-full text-base sm:mt-0 sm:h-12 sm:text-[15px]`}>
            {busy ? "Logging in…" : "Log in"}
          </button>
        </form>
      </div>
    </SiteShell>
  );
}
