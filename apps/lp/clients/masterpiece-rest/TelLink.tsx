"use client";

import { trackEvent } from "@/components/LPForm";

/**
 * 電話番号リンク。タップを `tel_tap` として記録する（CLAUDE.md 規約4）。
 * 2本のLPで共有するため、記録先の slug は呼び出し側から受け取る。
 */
export default function TelLink({ slug, tel }: { slug: string; tel: string }) {
  return (
    <a
      href={`tel:${tel.replace(/[^0-9+]/g, "")}`}
      onClick={() => trackEvent("tel_tap", slug)}
      style={{ color: "inherit", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}
    >
      {tel}
    </a>
  );
}
