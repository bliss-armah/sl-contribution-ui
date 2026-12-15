import { SiteShell } from "@/components/ui";

export default function Loading() {
  return (
    <SiteShell>
      <div role="status" aria-live="polite" className="py-24 text-center">
        <p className="text-[15px] text-ink-soft">Loading…</p>
      </div>
    </SiteShell>
  );
}
