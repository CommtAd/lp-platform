"use client";

import { useEffect, useState } from "react";
import { MAX_RENDER_WIDTH } from "@/components/LPCanvas";

interface StickyReserveProps {
  href: string;
  note: string;
  buttonText: string;
  /** これ以上スクロールしたら出す（px）。FVのCTAが見えている間は出さない。 */
  showAfter: number;
  colors: { cta: string; ink: string; line: string };
}

/**
 * スマートフォン下部の追従CTA。
 *
 * 共通の StickyFooterCTA は半透明＋ぼかし（グラスモーフィズム）なので、指示書の禁止事項に合わせ
 * 不透明の帯で作り直している。
 *   - 最終CTA（#reserve）とフッターが画面に入ったら隠す（本文・フッターを隠さない）。
 *   - 表示中は body に下余白を足し、最後のセクションが帯の下に潜らないようにする。
 *   - キャンバスと同じく最大幅 480px。
 */
export default function StickyReserve({ href, note, buttonText, showAfter, colors }: StickyReserveProps) {
  const [visible, setVisible] = useState(false);
  const external = /^https?:\/\//.test(href);

  useEffect(() => {
    const onScroll = () => {
      const past = window.scrollY >= showAfter;
      const ends = ["#reserve", "#site-footer"]
        .map((sel) => document.querySelector(sel))
        .some((el) => el && el.getBoundingClientRect().top < window.innerHeight);
      setVisible(past && !ends);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [showAfter]);

  useEffect(() => {
    const prev = document.body.style.paddingBottom;
    document.body.style.paddingBottom = visible ? "96px" : prev;
    return () => {
      document.body.style.paddingBottom = prev;
    };
  }, [visible]);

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
        pointerEvents: "none",
        transform: visible ? "translateY(0)" : "translateY(110%)",
        transition: "transform .25s ease-out",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: MAX_RENDER_WIDTH,
          background: "#FFFFFF",
          borderTop: `1px solid ${colors.line}`,
          padding: "8px 16px calc(10px + env(safe-area-inset-bottom))",
          pointerEvents: visible ? "auto" : "none",
        }}
      >
        <p style={{ margin: "0 0 6px", textAlign: "center", fontSize: 13, fontWeight: 700, color: colors.ink }}>{note}</p>
        <a
          href={href}
          data-cta="sticky"
          tabIndex={visible ? 0 : -1}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 56,
            borderRadius: 6,
            background: colors.cta,
            color: "#FFFFFF",
            fontWeight: 700,
            fontSize: 16,
            letterSpacing: "0.04em",
            textDecoration: "none",
          }}
        >
          {buttonText}
        </a>
      </div>
    </div>
  );
}
