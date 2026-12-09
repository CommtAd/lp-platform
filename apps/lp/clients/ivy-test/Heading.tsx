import type { CSSProperties, ReactNode } from "react";
import { C, FONT } from "./theme";

/**
 * 公式サイトと同じ見出しの組み方。
 *   ・・ RECOMMENDED   ← ロゴの2つの青い点＋大文字の英字（小さく）
 *   こんな方にオススメ  ← 明朝・グレー
 * 筆記体や金箔は使わない。
 */
export function Kicker({
  children,
  align = "center",
  style,
}: {
  children: ReactNode;
  align?: "center" | "left";
  style?: CSSProperties;
}) {
  return (
    <p
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: align === "center" ? "center" : "flex-start",
        gap: 8,
        margin: 0,
        fontFamily: FONT.serifEn,
        fontWeight: 600,
        fontSize: 13,
        letterSpacing: "0.18em",
        color: C.blueBrand,
        ...style,
      }}
    >
      <span aria-hidden="true" style={{ display: "inline-flex", gap: 3 }}>
        <Dot />
        <Dot />
      </span>
      {children}
    </p>
  );
}

function Dot() {
  return (
    <span
      style={{
        display: "block",
        width: 5,
        height: 5,
        borderRadius: "50%",
        background: C.blueBrand,
      }}
    />
  );
}

export function SectionTitle({
  kicker,
  children,
  align = "center",
}: {
  kicker?: string;
  children: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <div style={{ textAlign: align }}>
      {kicker && <Kicker align={align}>{kicker}</Kicker>}
      <h2
        style={{
          margin: kicker ? "10px 0 0" : 0,
          fontFamily: FONT.mincho,
          fontWeight: 600,
          fontSize: 22,
          lineHeight: 1.6,
          letterSpacing: "0.06em",
          color: C.ink,
          whiteSpace: "pre-line",
        }}
      >
        {children}
      </h2>
    </div>
  );
}
