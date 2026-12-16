"use client";

import { useEffect } from "react";

interface ReserveTrackerProps {
  /** 予約ページのURL（店舗ごと）。このどれかで始まるリンクのクリックだけを拾う。 */
  reserveUrls: string[];
}

/**
 * 予約CTAのクリック計測（michelle-pilates-shijonawate の ReserveTracker を、2店舗分のURLに対応させたもの）。
 * CVは hacomono 側で完了するため、LP側で取れるのは「予約ページへの遷移」まで。
 * ページ内の全予約リンク（追従フッター含む）を document のクリックで拾い、
 * GTM / Meta Pixel に送る。タグ自体は LPShell がダッシュボードの設定から注入する。
 *
 *   dataLayer: { event: "reserve_click", cta_position, store }
 *   fbq:       trackCustom "ReserveClick" { cta_position, store }
 *
 * cta_position はリンクの data-cta 属性、store は data-store 属性（nishio / kariya）。
 * 撃ちっぱなしで、遷移は止めない。
 */
export default function ReserveTracker({ reserveUrls }: ReserveTrackerProps) {
  const key = reserveUrls.join("\n");
  useEffect(() => {
    const urls = key.split("\n");
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || !urls.some((u) => link.href.startsWith(u))) return;
      const params = { cta_position: link.dataset.cta ?? "unknown", store: link.dataset.store ?? "unknown" };
      const w = window as unknown as {
        dataLayer?: unknown[];
        fbq?: (...a: unknown[]) => void;
      };
      (w.dataLayer ??= []).push({ event: "reserve_click", ...params });
      if (typeof w.fbq === "function") w.fbq("trackCustom", "ReserveClick", params);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [key]);

  return null;
}
