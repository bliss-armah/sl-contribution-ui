import type { ReactNode } from "react";

/** The Star Legends mark: a single gold star, drawn once, used everywhere. */
export function StarMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M12 1.8l3.1 6.9 7.5.8-5.6 5.1 1.6 7.4L12 18.2 5.4 22l1.6-7.4L1.4 9.5l7.5-.8L12 1.8z" />
    </svg>
  );
}

/** Logo lockup: gold star in an ink roundel beside the wordmark. */
export function Logo({
  tone = "ink",
  compact = false,
}: {
  tone?: "ink" | "cream";
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          tone === "ink" ? "bg-ink-fixed text-gold-bright" : "bg-gold-bright text-ink-fixed"
        }`}
      >
        <StarMark className="h-5 w-5" />
      </span>
      {compact ? null : (
        <span
          className={`text-lg font-extrabold leading-none tracking-[-0.03em] sm:text-xl ${
            tone === "ink" ? "text-ink" : "text-cream-fixed"
          }`}
        >
          Star Legends
          <span
            className={`mt-1 hidden font-sans text-[0.65rem] font-semibold uppercase tracking-[0.18em] min-[420px]:block ${
              tone === "ink" ? "text-gold-deep" : "text-gold-bright"
            }`}
          >
            Contributions
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * Campaign cover: the admin photo when there is one, otherwise a
 * designed ink cover with the star pattern and a large gold star.
 * Never a blank grey box.
 */
export function CampaignCover({
  photoUrl,
  category,
  className = "aspect-[16/9]",
  starClassName = "h-16 w-16",
}: {
  photoUrl: string | null;
  category?: string | null;
  className?: string;
  starClassName?: string;
}) {
  if (photoUrl) {
    return (
      // Photo URLs are admin-supplied and may be any host, so plain
      // img instead of next/image (which needs configured domains).
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt=""
        className={`${className} w-full object-cover`}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`${className} star-pattern relative flex w-full items-center justify-center overflow-hidden bg-ink-fixed`}
    >
      <StarMark className={`${starClassName} text-gold-bright`} />
      {category ? (
        <span className="absolute bottom-4 left-5 text-lg font-semibold italic tracking-tight text-cream-fixed/90">
          {category}
        </span>
      ) : null}
    </div>
  );
}

/** Designed empty state: star pattern panel, serif line, optional action. */
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="star-pattern rounded-3xl border border-line bg-paper px-6 py-12 text-center shadow-card">
      <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-gold-bg text-gold-deep">
        <StarMark className="h-7 w-7" />
      </span>
      <p className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-ink">
        {title}
      </p>
      {children ? (
        <div className="mx-auto mt-2 max-w-md text-base leading-7 text-ink-soft">
          {children}
        </div>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

/** Small gold eyebrow label above section headlines. */
export function Eyebrow({
  children,
  tone = "light",
}: {
  children: ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <p
      className={`flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] ${
        tone === "dark" ? "text-gold-bright" : "text-gold-deep"
      }`}
    >
      <StarMark
        className={`h-3.5 w-3.5 ${tone === "dark" ? "text-gold-bright" : "text-gold"}`}
      />
      {children}
    </p>
  );
}
