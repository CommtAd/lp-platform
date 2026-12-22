"use client";

import { useEffect } from "react";

/**
 * 予約CTAのクリック計測（2026-12-22 の修正依頼）。LP到達 → CTAクリック → リード の
 * どこで離脱しているかを見るための中間指標で、CVではない。
 *
 *   fbq trackCustom "CTAクリック" { cta_location, cta_section? }
 *
 * `data-cta` を持つリンク（＝全予約CTA）のクリックを document で拾う。他LPの ReserveTracker /
 * CtaTracker と同じ作りで、遷移は止めない。最適化イベントの Lead は予約サイト側で発火するので、
 * **ここでは撃たない**（クリックで撃つと過大計上になる）。
 * ピクセル本体は LPShell がダッシュボードの設定から注入する。未設定・ブロック時は何もしない。
 */
export default function CtaTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[data-cta]");
      if (!link) return;
      const { fbq } = window as unknown as { fbq?: (...args: unknown[]) => void };
      if (typeof fbq !== "function") return;
      const params: Record<string, string> = { cta_location: link.dataset.cta ?? "unknown" };
      if (link.dataset.ctaSection) params.cta_section = link.dataset.ctaSection;
      fbq("trackCustom", "CTAクリック", params);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
