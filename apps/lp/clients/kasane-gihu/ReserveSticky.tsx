"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * 固定CTA。FVの予約ボタンが画面の上へ抜けたら出す（指示書 §5「固定CTA」）。
 * 共通の StickyFooterCTA は `data-cta`（計測とUTM引き継ぎ）を付けられず、
 * 幅390pxのキャンバスと倍率も合わないため使わない。
 */
export default function ReserveSticky({ watchId, className, children }: { watchId: string; className: string; children: ReactNode }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(watchId);
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(target);
    return () => io.disconnect();
  }, [watchId]);

  return (
    <div className={className} hidden={!visible}>
      {children}
    </div>
  );
}
