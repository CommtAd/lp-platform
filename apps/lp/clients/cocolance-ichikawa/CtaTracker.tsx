"use client";

import { useEffect } from "react";

/**
 * 予約CTAのクリック計測（swan-pilates-gamagori の ReserveTracker と同じ送り先）。
 * `data-cta` 属性を持つリンク（＝全予約CTA・追従CTA）のクリックを document で拾い、
 * GTM / Meta Pixel に送る。タグ自体は LPShell がダッシュボードの設定から注入する。
 *
 *   dataLayer: { event: "reserve_click", cta_position }
 *   fbq:       trackCustom "ReserveClick" { cta_position }
 *
 * **これは中間指標で、CVではない。** 予約完了は hacomono 側で起きるため、LP側では撃たない
 * （CTAクリックやLP表示でCVを撃つと過大計上になる）。撃ちっぱなしで、遷移は止めない。
 */
export default function CtaTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[data-cta]") as HTMLAnchorElement | null;
      if (!link) return;
      const params = { cta_position: link.dataset.cta ?? "unknown" };
      const w = window as unknown as { dataLayer?: unknown[]; fbq?: (...a: unknown[]) => void };
      (w.dataLayer ??= []).push({ event: "reserve_click", ...params });
      if (typeof w.fbq === "function") w.fbq("trackCustom", "ReserveClick", params);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
