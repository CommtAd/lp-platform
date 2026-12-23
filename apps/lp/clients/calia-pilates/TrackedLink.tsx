"use client";

import type { CSSProperties, ReactNode } from "react";
import { trackEvent } from "@/components/LPForm";

/** tel: / LINE リンク。タップ時に trackEvent('tel_tap' | 'line_tap') を送る（CLAUDE.md §4）。 */
export default function TrackedLink({
  kind,
  href,
  slug,
  style,
  children,
}: {
  kind: "tel_tap" | "line_tap";
  href: string;
  slug: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const external = kind === "line_tap";
  return (
    <a
      href={href}
      onClick={() => trackEvent(kind, slug)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      style={style}
    >
      {children}
    </a>
  );
}
