"use client";

import { useEffect, useState } from "react";
import { primaryButtonClassName } from "./ui";

export function MobileContributeBar({
  targetId,
  label = "Contribute",
}: {
  targetId: string;
  label?: string;
}) {
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => setFormVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  return (
    <div
      aria-hidden={formVisible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-glass px-5 pt-3 backdrop-blur-xl transition-transform duration-300 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden ${
        formVisible ? "translate-y-full" : "translate-y-0"
      }`}
    >
      <a
        href={`#${targetId}`}
        tabIndex={formVisible ? -1 : 0}
        className={`${primaryButtonClassName} w-full`}
      >
        {label}
      </a>
    </div>
  );
}
