"use client";

import { useEffect, useState } from "react";

interface StickyReserveProps {
  href: string;
  label: string;
  value: string;
  /** 価格の後ろに小さく付ける表記（税込など）。 */
  sub?: string;
  buttonText: string;
  /** この位置(px)までスクロールしたら出す。 */
  showAfter: number;
  /** この要素が画面に入ったら隠す（最終CTAと二重にしない）。 */
  hideAt: string;
  colors: { bg: string; line: string; ink: string; dim: string; accent: string; button: string; buttonText: string };
}

/**
 * スマホ下部の固定CTA。共通の StickyFooterCTA は丸いピル型のボタンと光るアニメーションが付くため、
 * 角の立ったボタンで統一しているこのLPでは、同じ役割の部品を1段の帯として持つ。
 * 計測は ReserveTracker が拾う（data-cta が無いリンクは "sticky" として送られる）。
 */
export default function StickyReserve({ href, label, value, sub, buttonText, showAfter, hideAt, colors }: StickyReserveProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const target = document.querySelector(hideAt);
      const reached = target ? target.getBoundingClientRect().top <= window.innerHeight * 0.85 : false;
      setVisible(window.scrollY >= showAfter && !reached);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [showAfter, hideAt]);

  // 帯の高さぶん、ページ末尾に余白を確保する。
  useEffect(() => {
    const prev = document.body.style.paddingBottom;
    document.body.style.paddingBottom = "80px";
    return () => {
      document.body.style.paddingBottom = prev;
    };
  }, []);

  return (
    <div
      aria-hidden={!visible}
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        display: "flex",
        justifyContent: "center",
        pointerEvents: visible ? "auto" : "none",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: "opacity 0.25s ease, transform 0.25s ease",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 12px calc(10px + env(safe-area-inset-bottom))",
          background: colors.bg,
          borderTop: `1px solid ${colors.line}`,
        }}
      >
        <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.2 }}>
          <span style={{ fontSize: 10.5, color: colors.dim, whiteSpace: "nowrap" }}>{label}</span>
          <span style={{ display: "flex", alignItems: "baseline", whiteSpace: "nowrap" }}>
            <span style={{ fontFamily: "'Cormorant Garamond', 'Noto Serif JP', serif", fontSize: 26, fontWeight: 600, lineHeight: 1, color: colors.accent, fontVariantNumeric: "lining-nums" }}>{value}</span>
            {sub && <span style={{ fontSize: 9.5, color: colors.dim, marginLeft: 1 }}>{sub}</span>}
          </span>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={visible ? 0 : -1}
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            height: 56,
            background: colors.button,
            color: colors.buttonText,
            textDecoration: "none",
            fontFamily: "'Noto Sans JP', sans-serif",
            fontSize: 14.5,
            fontWeight: 700,
            letterSpacing: "0.04em",
            borderRadius: 3,
            whiteSpace: "nowrap",
          }}
        >
          {buttonText}
          <span aria-hidden style={{ fontSize: 14 }}>→</span>
        </a>
      </div>
    </div>
  );
}
