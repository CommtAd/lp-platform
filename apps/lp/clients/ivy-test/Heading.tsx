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
  xmas = false,
  style,
}: {
  children: ReactNode;
  align?: "center" | "left";
  /** キャンペーン関連の見出しだけ、ロゴの2つの点を赤と緑にする。 */
  xmas?: boolean;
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
        color: xmas ? C.pine : C.blueBrand,
        ...style,
      }}
    >
      <span aria-hidden="true" style={{ display: "inline-flex", gap: 3 }}>
        <Dot color={xmas ? C.holly : C.blueBrand} />
        <Dot color={xmas ? C.pine : C.blueBrand} />
      </span>
      {children}
    </p>
  );
}

function Dot({ color }: { color: string }) {
  return (
    <span
      style={{
        display: "block",
        width: 5,
        height: 5,
        borderRadius: "50%",
        background: color,
      }}
    />
  );
}

/**
 * 柊の小枝（静止画のフラットなイラスト）。クリスマスの印としてキャンペーン枠などに1つずつ。
 * グラデーション・光沢・アニメーションは付けない。
 */
export function Holly({
  size = 34,
  onDark = false,
  style,
}: {
  size?: number;
  /** 深緑の面に置くとき。葉を明るい緑にする。 */
  onDark?: boolean;
  style?: CSSProperties;
}) {
  const leaf = onDark ? "#8FBFA8" : C.pine;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size * 0.62}
      viewBox="0 0 50 31"
      style={{ display: "block", ...style }}
    >
      <path
        d="M24 17 C19 10 12 7 3 8 C6 10 5 13 8 14 C6 16 8 18 6 20 C13 22 20 21 24 17 Z"
        fill={leaf}
      />
      <path
        d="M26 17 C31 10 38 7 47 8 C44 10 45 13 42 14 C44 16 42 18 44 20 C37 22 30 21 26 17 Z"
        fill={leaf}
      />
      <circle cx="25" cy="19.5" r="3.6" fill={C.holly} />
      <circle cx="20.6" cy="23.6" r="3.2" fill={C.holly} />
      <circle cx="29.4" cy="23.6" r="3.2" fill={C.holly} />
    </svg>
  );
}

export function SectionTitle({
  kicker,
  children,
  align = "center",
  xmas = false,
}: {
  kicker?: string;
  children: ReactNode;
  align?: "center" | "left";
  xmas?: boolean;
}) {
  return (
    <div style={{ textAlign: align }}>
      {kicker && (
        <Kicker align={align} xmas={xmas}>
          {kicker}
        </Kicker>
      )}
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
