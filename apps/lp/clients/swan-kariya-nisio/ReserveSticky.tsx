"use client";

import { useEffect, useState, type ReactNode } from "react";

interface ReserveStickyProps {
  offers: ReactNode[];
  stores: { key: string; short: string; reserveUrl: string }[];
  /** この位置(px)までスクロールしたら出す。 */
  showAfter?: number;
  buttonGradient: string;
  shadowColor: string;
  borderColor: string;
}

/**
 * 追従フッター。見た目と出方は共通の `StickyFooterCTA` に合わせ、
 * 2店舗合同LPのためボタンだけを店舗別の2つにしたもの
 * （共通コンポーネントはボタン1つの作りで、他LPも使っているため変更しない）。
 */
export default function ReserveSticky({
  offers,
  stores,
  showAfter = 560,
  buttonGradient,
  shadowColor,
  borderColor,
}: ReserveStickyProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY >= showAfter);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [showAfter]);

  // 最後のセクションが追従バーに隠れないよう、バーの高さぶん余白を確保する。
  useEffect(() => {
    const prev = document.body.style.paddingBottom;
    document.body.style.paddingBottom = "104px";
    return () => {
      document.body.style.paddingBottom = prev;
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
        animation: "stickyUp 0.4s cubic-bezier(0.22,1,0.36,1) both",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          margin: "0 12px 12px",
          padding: "12px 14px",
          background: "rgba(255,255,255,0.94)",
          backdropFilter: "blur(10px)",
          border: `1px solid ${borderColor}`,
          borderRadius: 16,
          boxShadow: "0 8px 26px rgba(96,76,63,0.22)",
          pointerEvents: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 9,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
          {offers.map((offer, i) => (
            <span key={i} style={{ display: "contents" }}>
              {i > 0 && <span style={{ width: 1, height: 14, background: "rgba(96,76,63,0.25)" }} />}
              {offer}
            </span>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {stores.map((s) => (
            <a
              key={s.key}
              href={s.reserveUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cta="sticky"
              data-store={s.key}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: 52,
                background: buttonGradient,
                color: "#FFFFFF",
                textDecoration: "none",
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "0.04em",
                whiteSpace: "nowrap",
                borderRadius: 999,
                boxShadow: `0 6px 16px ${shadowColor}`,
              }}
            >
              {s.short}を予約
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
