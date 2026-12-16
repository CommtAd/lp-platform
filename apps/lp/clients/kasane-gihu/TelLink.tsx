"use client";

import { trackEvent } from "@/components/LPForm";

/** 電話リンク。タップを submissions に記録する（CLAUDE.md §4）。 */
export default function TelLink({ tel, slug, className }: { tel: string; slug: string; className?: string }) {
  return (
    <a href={`tel:${tel}`} className={className} onClick={() => trackEvent("tel_tap", slug)}>
      {tel}
    </a>
  );
}
