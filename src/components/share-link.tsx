"use client";

import { useState } from "react";
import { secondaryButtonClassName } from "./ui";

export function ShareLink({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <code className="rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
        /c/{slug}
      </code>
      <button type="button" onClick={copy} className={secondaryButtonClassName}>
        {copied ? "Link copied" : "Copy share link"}
      </button>
    </div>
  );
}
