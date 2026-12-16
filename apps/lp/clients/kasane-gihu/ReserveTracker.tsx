"use client";

import { useEffect } from "react";

/**
 * 予約導線の計測とUTMの引き継ぎ。ピクセル本体は LPShell がダッシュボードの設定から注入する。
 *
 *   予約ボタン  fbq track "Lead" { content_name: data-cta の値 } / dataLayer "reserve_click"
 *   電話        fbq track "Contact"（submissions への記録は TelLink の trackEvent が行う）
 *   50%スクロール fbq trackCustom "ScrollDepth50"（1回だけ）
 *
 * 予約の完了は hacomono 側で起きるので、LP側で取れるのはクリックまで。
 * ピクセル未設定のときは window.fbq が無いので、Metaへは何も送られない。
 */
export default function ReserveTracker({ reserveUrl }: { reserveUrl: string }) {
  useEffect(() => {
    const w = window as unknown as { dataLayer?: unknown[]; fbq?: (...a: unknown[]) => void };
    const send = (method: "track" | "trackCustom", event: string, params?: Record<string, string>) => {
      if (typeof w.fbq !== "function") return;
      if (params) w.fbq(method, event, params);
      else w.fbq(method, event);
    };

    // LPのURLに付いた utm_* を予約URLへ引き継ぐ。無い項目は初期値のまま。
    const incoming = new URLSearchParams(window.location.search);
    document.querySelectorAll<HTMLAnchorElement>("a[data-cta]").forEach((a) => {
      if (!a.href.startsWith(reserveUrl)) return;
      const url = new URL(a.href);
      incoming.forEach((value, key) => {
        if (key.startsWith("utm_") && value) url.searchParams.set(key, value);
      });
      a.href = url.toString();
    });

    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link) return;
      if (link.href.startsWith("tel:")) {
        send("track", "Contact");
      } else if (link.href.startsWith(reserveUrl)) {
        const position = link.dataset.cta ?? "unknown";
        (w.dataLayer ??= []).push({ event: "reserve_click", cta_position: position });
        send("track", "Lead", { content_name: position });
      }
    };

    const onScroll = () => {
      if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight / 2) return;
      window.removeEventListener("scroll", onScroll);
      send("trackCustom", "ScrollDepth50");
    };

    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("scroll", onScroll);
    };
  }, [reserveUrl]);

  return null;
}
