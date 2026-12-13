"use client";

/**
 * Motion primitives adapted from the NEW sprintelex.com redesign
 * (components/redesign/Reveal.tsx, the mobbin system):
 * - Reveal: blur + rise on scroll into view.
 * - HeroItem: staggered blur + rise on load.
 * - RotatingIcon: slot-machine icon tile inside the hero headline,
 *   adapted to Star Legends (star / heart / trophy / MoMo phone).
 * Reduced motion: MotionConfig reducedMotion="user" globally, and
 * the rotating loop is disabled outright.
 */
import { Heart, Smartphone, Trophy } from "lucide-react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StarMark } from "./brand";

export const EASE = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-64px" }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroItem({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* Slot-machine icon for the hero headline, mobbin recipe as adapted
 * on sprintelex.com: crossfade in place, stacked absolute layers.
 * In: 440ms scale keyframes, opacity/blur 198ms. Out: 240ms.
 * One slot advances per 2040ms tick (4080ms per slot with the
 * offset), hover pauses, click advances, reduced motion stops it. */
const ICON_KINDS = ["star", "heart", "trophy", "momo"] as const;

const ICON_IN = {
  opacity: 1,
  scale: [0.72, 1.02, 0.995, 1.001, 1],
  filter: "blur(0px)",
  transition: {
    scale: { duration: 0.44, times: [0, 0.45, 0.68, 0.85, 1], ease: "easeOut" as const },
    opacity: { duration: 0.198, ease: "easeOut" as const },
    filter: { duration: 0.198, ease: "easeOut" as const },
  },
};

const ICON_OUT = {
  opacity: 0,
  scale: 0.78,
  filter: "blur(7px)",
  transition: { duration: 0.24, ease: "easeOut" as const },
};

function IconTile({ kind }: { kind: (typeof ICON_KINDS)[number] }) {
  const tile =
    "flex h-full w-full items-center justify-center";
  switch (kind) {
    case "star":
      return (
        <span className={`${tile} bg-gold-bright text-ink-fixed`}>
          <StarMark className="h-[58%] w-[58%]" />
        </span>
      );
    case "heart":
      return (
        <span className={`${tile} bg-[#1c7d46] text-white`}>
          <Heart aria-hidden="true" className="h-[55%] w-[55%]" fill="currentColor" strokeWidth={0} />
        </span>
      );
    case "trophy":
      return (
        <span className={`${tile} bg-ink-fixed text-gold-bright`}>
          <Trophy aria-hidden="true" className="h-[55%] w-[55%]" />
        </span>
      );
    case "momo":
      return (
        <span className={`${tile} bg-sand text-ink`}>
          <Smartphone aria-hidden="true" className="h-[55%] w-[55%]" />
        </span>
      );
  }
}

export function RotatingIcon({ offset = 0 }: { offset?: number }) {
  const [i, setI] = useState(0);
  const reduceMotion = useReducedMotion();
  const controls = useRef<{
    pause: () => void;
    resume: () => void;
    advance: () => void;
  } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let deadline = 0;
    let remaining = 0;
    const clearTimer = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };
    const schedule = (ms: number) => {
      clearTimer();
      deadline = Date.now() + ms;
      timer = setTimeout(() => {
        setI((v) => (v + 1) % ICON_KINDS.length);
        schedule(4080);
      }, ms);
    };
    controls.current = {
      pause: () => {
        if (timer) {
          remaining = Math.max(0, deadline - Date.now());
          clearTimer();
        }
      },
      resume: () => {
        if (remaining > 0 && !reduceMotion) schedule(remaining);
      },
      advance: () => {
        setI((v) => (v + 1) % ICON_KINDS.length);
        if (!reduceMotion) schedule(4080);
      },
    };
    if (!reduceMotion) schedule(2540 + offset * 2040);
    return () => {
      clearTimer();
      controls.current = null;
    };
  }, [reduceMotion, offset]);

  return (
    <span
      aria-hidden="true"
      className="relative mx-2 inline-flex h-[0.85em] w-[0.85em] translate-y-[0.1em] items-center justify-center overflow-hidden rounded-[28%] bg-paper align-baseline"
      onMouseEnter={() => controls.current?.pause()}
      onMouseLeave={() => controls.current?.resume()}
      onClick={() => controls.current?.advance()}
      title="Switch icon"
    >
      {ICON_KINDS.map((kind, idx) => (
        <motion.span
          key={kind}
          className="absolute inset-0 flex items-center justify-center"
          initial={false}
          animate={idx === i ? ICON_IN : ICON_OUT}
        >
          <IconTile kind={kind} />
        </motion.span>
      ))}
    </span>
  );
}
