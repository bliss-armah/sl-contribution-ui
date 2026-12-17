import type { ReactNode } from "react";
import Image from "next/image";
import { avatarSrc } from "@/lib/api";

/** The Star Legends mark: a single ink star, drawn once, used everywhere. */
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

/** Logo lockup: ink star in an ink roundel beside the wordmark. */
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
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[30%] ring-1 ring-line-strong ${
          tone === "ink" ? "bg-ink-fixed text-cream-fixed" : "bg-cream-fixed text-ink-fixed"
        }`}
      >
        <StarMark className="h-[18px] w-[18px]" />
      </span>
      {compact ? null : (
        <span
          className={`text-[17px] font-semibold leading-none tracking-[-0.01em] ${
            tone === "ink" ? "text-ink" : "text-cream-fixed"
          }`}
        >
          Star Legends
          <span
            className={`mt-1 hidden font-sans text-[0.6rem] font-semibold uppercase tracking-[0.14em] min-[420px]:block ${
              tone === "ink" ? "text-ink-soft" : "text-cream-fixed/70"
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
 * designed ink cover with the star pattern and a large ink star.
 * Never a blank grey box.
 */
export function CampaignCover({
  photoUrl,
  className = "aspect-[16/9]",
  starClassName = "h-16 w-16",
}: {
  photoUrl: string | null;
  className?: string;
  starClassName?: string;
}) {
  if (photoUrl) {
    const src = avatarSrc(photoUrl) ?? photoUrl;
    // Uploads served from our Supabase host go through next/image
    // resizing (phones on metered data get a small variant); external
    // admin-supplied https covers stay plain img with lazy loading,
    // since the optimizer only allows configured hosts.
    if (src.includes(".supabase.co/")) {
      return (
        <Image
          src={src}
          alt=""
          width={1600}
          height={900}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 400px"
          loading="lazy"
          className={`${className} w-full object-cover`}
        />
      );
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className={`${className} w-full object-cover`}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`${className} star-pattern relative flex w-full items-center justify-center overflow-hidden bg-ink-fixed`}
    >
      <StarMark className={`${starClassName} text-cream-fixed`} />
    </div>
  );
}

/** Designed empty state: grey panel, ink star, optional action. */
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
    <div className="rounded-[1.75rem] bg-paper px-5 py-9 text-center shadow-card sm:rounded-[2rem] sm:px-6 sm:py-12">
      <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent-bg text-accent-deep">
        <StarMark className="h-7 w-7" />
      </span>
      <p className="mt-5 text-[24px] font-semibold tracking-[-0.02em] text-ink">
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

/** Small ink eyebrow label above section headlines. */
export function Eyebrow({
  children,
  tone = "light",
}: {
  children: ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <p
      className={`flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] ${
        tone === "dark" ? "text-cream-fixed" : "text-accent-deep"
      }`}
    >
      <StarMark
        className={`h-3.5 w-3.5 ${tone === "dark" ? "text-cream-fixed" : "text-accent-deep"}`}
      />
      {children}
    </p>
  );
}
