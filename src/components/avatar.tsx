import { avatarSrc } from "@/lib/api";
import { initials } from "@/lib/format";

const SIZES = {
  sm: "h-9 w-9 text-[13px]",
  md: "h-11 w-11 text-sm",
  lg: "h-20 w-20 text-2xl",
  xl: "h-24 w-24 text-3xl",
  "2xl": "h-32 w-32 text-4xl",
} as const;

/**
 * Contributor avatar with an initials fallback. Plain img (not
 * next/image), matching campaign photos: avatar URLs are relative to
 * the API origin, which varies by environment, so there is no stable
 * remote host to configure in next.config.
 */
export function Avatar({
  displayName,
  avatarUrl,
  size = "md",
  onDark = false,
}: {
  displayName: string;
  avatarUrl: string | null;
  size?: keyof typeof SIZES;
  onDark?: boolean;
}) {
  const ring = onDark ? "ring-cream-fixed/40" : "ring-accent-line";
  const src = avatarSrc(avatarUrl);
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        className={`${SIZES[size]} shrink-0 rounded-full object-cover ring-2 ${ring}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${SIZES[size]} inline-flex shrink-0 items-center justify-center rounded-full bg-ink-fixed font-semibold text-cream-fixed ring-2 ${ring}`}
    >
      {initials(displayName)}
    </span>
  );
}
