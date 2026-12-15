"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { secondaryButtonClassName } from "./ui";

export function ShareLink({
  slug,
  title,
}: {
  slug: string;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function shareOnWhatsApp() {
    const text = title
      ? `${title} — support this cause on Star Legends: ${window.location.href}`
      : `Support this cause on Star Legends: ${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
      <code className="inline-flex min-h-11 min-w-0 flex-1 items-center break-all rounded-2xl border border-line bg-sand px-4 py-2 text-[13px] sm:flex-none sm:rounded-full sm:text-sm font-medium text-ink-soft">
        /c/{slug}
      </code>
      <button type="button" onClick={copy} className={`${secondaryButtonClassName} flex-1 sm:flex-none`}>
        {copied ? (
          <Check aria-hidden="true" className="h-4 w-4 text-green" />
        ) : (
          <Link2 aria-hidden="true" className="h-4 w-4" />
        )}
        {copied ? "Link copied" : "Copy share link"}
      </button>
      <button
        type="button"
        onClick={shareOnWhatsApp}
        className={`${secondaryButtonClassName} flex-1 sm:flex-none`}
      >
        <MessageCircle aria-hidden="true" className="h-4 w-4 text-green" />
        Share on WhatsApp
      </button>
    </div>
  );
}
