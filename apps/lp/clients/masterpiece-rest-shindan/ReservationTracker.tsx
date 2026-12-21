"use client";

import { useEffect } from "react";

/**
 * 体験予約完了の計測（サンクスページで1回だけ）。
 *
 * Meta の CV（`Lead` / clients.meta_cv_event）は LPForm が送信成功時に送っている。
 * ここでは GTM / GA4 用に、診断完了（`diagnosis_complete`）とは別のイベントを dataLayer に積む:
 *   { event: "trial_reservation_complete", lp: <slug>, diagnosis_result?: "A" | "B" | "C" }
 * アンケート型LPから来た場合は、直前の診断結果も一緒に送る（sessionStorage）。
 */
export default function ReservationTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `mr-reserved-${slug}`;
    if (sessionStorage.getItem(key)) return; // 再読み込みで二重に数えない
    sessionStorage.setItem(key, "1");
    let result: string | undefined;
    try {
      result = JSON.parse(sessionStorage.getItem("mr-diagnosis") ?? "null")?.result ?? undefined;
    } catch {
      result = undefined;
    }
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer ??= []).push({
      event: "trial_reservation_complete",
      lp: slug,
      ...(result ? { diagnosis_result: result } : {}),
    });
  }, [slug]);
  return null;
}
