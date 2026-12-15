"use client";

import { usePathname } from "next/navigation";
import { StarField } from "./star-field";

export function SiteStarField() {
  const pathname = usePathname();
  const intensity = pathname === "/" ? 1 : 0.6;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <StarField intensity={intensity} />
    </div>
  );
}
