import type { CSSProperties, ReactNode } from "react";
import { C, FONT, GOLD_TEXT, RED_GRAD } from "./theme";

/* ── 見出し ─────────────────────────────────────────────── */

/** 筆記体1語の金の飾り見出し（Message / Christmas など）。 */
export function ScriptKicker({
  children,
  size = 34,
  style,
}: {
  children: ReactNode;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <p
      style={{
        margin: 0,
        fontFamily: FONT.script,
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1.1,
        color: C.goldMid,
        ...style,
      }}
    >
      {children}
    </p>
  );
}

/** 英字の小さなラベル（ACCESS など）。 */
export function Kicker({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <p
      style={{
        margin: 0,
        fontFamily: FONT.serifEn,
        fontWeight: 600,
        fontSize: 14,
        letterSpacing: "0.24em",
        color: C.skyText,
        ...style,
      }}
    >
      {children}
    </p>
  );
}

export function SectionTitle({
  script,
  kicker,
  children,
}: {
  /** 筆記体の飾り見出し。 */
  script?: string;
  /** 英字の小さなラベル（script と併用しない）。 */
  kicker?: string;
  children: ReactNode;
}) {
  return (
    <div style={{ textAlign: "center" }}>
      {script && <ScriptKicker>{script}</ScriptKicker>}
      {kicker && <Kicker>{kicker}</Kicker>}
      <h2
        style={{
          margin: "8px 0 0",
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
      <GoldDivider style={{ marginTop: 14 }} />
    </div>
  );
}

/** 見出し下の短い金の罫＋中央の小さな菱形。 */
export function GoldDivider({ style }: { style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, ...style }}
    >
      <span style={{ width: 40, height: 1, background: C.gold }} />
      <span style={{ width: 6, height: 6, background: C.sky, transform: "rotate(45deg)" }} />
      <span style={{ width: 40, height: 1, background: C.gold }} />
    </div>
  );
}

/** 「── テキスト ──」の金罫つき小見出し。 */
export function RuledLabel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <p
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        margin: 0,
        fontFamily: FONT.mincho,
        fontWeight: 600,
        fontSize: 13,
        letterSpacing: "0.12em",
        color: C.goldText,
        ...style,
      }}
    >
      <span aria-hidden="true" style={{ flex: 1, height: 1, background: C.gold }} />
      {children}
      <span aria-hidden="true" style={{ flex: 1, height: 1, background: C.gold }} />
    </p>
  );
}

/* ── 装飾（SVG・自作） ───────────────────────────────── */

/** 金のメダル（「クリスマス限定特典」など）。 */
export function Medal({ lines, size = 84 }: { lines: string[]; size?: number }) {
  return (
    <div
      style={{
        position: "relative",
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: "50%",
        background:
          "radial-gradient(circle at 35% 30%, #F6E7BC 0%, #D8BC74 45%, #B08A3F 100%)",
        boxShadow: "0 2px 6px rgba(138,106,44,0.28)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: C.white,
        fontFamily: FONT.mincho,
        fontWeight: 700,
        textAlign: "center",
        textShadow: "0 1px 2px rgba(110,80,25,0.45)",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 4,
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,0.7)",
        }}
      />
      {lines.map((l, i) => (
        <span
          key={i}
          style={{
            display: "block",
            fontSize: i === lines.length - 1 ? size * 0.23 : size * 0.15,
            lineHeight: 1.25,
            letterSpacing: "0.04em",
          }}
        >
          {l}
        </span>
      ))}
    </div>
  );
}

/** 深紅のリボンタグ（左端を切り欠いた形）。 */
export function RibbonTag({ head, children }: { head: string; children: ReactNode }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "5px 12px 5px 16px",
        background: RED_GRAD,
        color: C.white,
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 8px 50%)",
        fontFamily: FONT.mincho,
        fontWeight: 700,
        fontSize: 12,
        letterSpacing: "0.06em",
        lineHeight: 1.3,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          padding: "1px 6px",
          border: "1px solid rgba(255,255,255,0.8)",
          borderRadius: 2,
          fontSize: 11,
        }}
      >
        {head}
      </span>
      {children}
    </div>
  );
}

/**
 * もみの枝＋赤いリボン＋金のオーナメントのイラスト（FV・クロージングの右上に1つ）。
 * 参考サイトの画像は使わず、ここで描いている。
 */
export function XmasSprig({ width = 132, style }: { width?: number; style?: CSSProperties }) {
  const branches: [number, number, number, number][] = [
    [6, 74, 126, 26],
    [44, 88, 128, 62],
  ];
  const needles: ReactNode[] = [];
  branches.forEach(([x1, y1, x2, y2], b) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const n = Math.round(len / 4.2);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      const l = 11 * (1 - t * 0.45);
      for (const side of [-1, 1]) {
        // 進行方向から55°開いた向き
        const a = (55 * Math.PI) / 180;
        const vx = ux * Math.cos(a) - side * uy * Math.sin(a);
        const vy = uy * Math.cos(a) + side * ux * Math.sin(a);
        needles.push(
          <line
            key={`${b}-${i}-${side}`}
            x1={px.toFixed(1)}
            y1={py.toFixed(1)}
            x2={(px + vx * l).toFixed(1)}
            y2={(py + vy * l).toFixed(1)}
            stroke={(i + (side > 0 ? 1 : 0)) % 2 ? "#2F5E4E" : "#4C7C60"}
            strokeWidth={1.4}
            strokeLinecap="round"
          />,
        );
      }
    }
  });

  return (
    <svg
      aria-hidden="true"
      width={width}
      height={(width * 96) / 140}
      viewBox="0 0 140 96"
      style={{ display: "block", overflow: "visible", ...style }}
    >
      <defs>
        <radialGradient id="xs-bauble" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FBF0CF" />
          <stop offset="45%" stopColor="#D8BC74" />
          <stop offset="100%" stopColor="#9C7A35" />
        </radialGradient>
        <radialGradient id="xs-bauble-sky" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#E4F1FA" />
          <stop offset="50%" stopColor="#7DB3D6" />
          <stop offset="100%" stopColor="#3B7BA6" />
        </radialGradient>
        <linearGradient id="xs-bow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C8243F" />
          <stop offset="100%" stopColor="#8A0F23" />
        </linearGradient>
      </defs>
      {branches.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5B4A32" strokeWidth={1.6} />
      ))}
      {needles}
      {/* オーナメント */}
      <line x1="112" y1="33" x2="112" y2="46" stroke={C.goldMid} strokeWidth={0.8} />
      <rect x="108.5" y="44" width="7" height="5" rx="1" fill="#B08A3F" />
      <circle cx="112" cy="59" r="11.5" fill="url(#xs-bauble)" />
      {/* ブランドの水色のオーナメント（小） */}
      <line x1="94" y1="40" x2="94" y2="62" stroke={C.goldMid} strokeWidth={0.8} />
      <rect x="91.5" y="60.5" width="5" height="4" rx="1" fill="#B08A3F" />
      <circle cx="94" cy="71" r="7.5" fill="url(#xs-bauble-sky)" />
      {/* 実 */}
      <circle cx="30" cy="66" r="3.4" fill="#B8122F" />
      <circle cx="36" cy="70" r="3" fill="#A51C30" />
      <circle cx="29" cy="72.5" r="2.8" fill="#8A0F23" />
      {/* リボン */}
      <g transform="translate(70 52)">
        <path d="M-2 2 L-12 26 L-6 23 L-3 29 L3 6 Z" fill="url(#xs-bow)" />
        <path d="M2 2 L14 24 L8 22 L6 28 L-1 6 Z" fill="url(#xs-bow)" />
        <path d="M0 0 C-10 -16 -26 -10 -20 -1 C-16 5 -6 4 0 0 Z" fill="url(#xs-bow)" />
        <path d="M0 0 C10 -16 26 -10 20 -1 C16 5 6 4 0 0 Z" fill="url(#xs-bow)" />
        <ellipse cx="0" cy="0.5" rx="4.6" ry="4" fill="#B8122F" />
      </g>
    </svg>
  );
}

/** 金のグラデーション文字。 */
export function GoldText({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <span className="xs-gold" style={{ backgroundImage: GOLD_TEXT, ...style }}>
      {children}
    </span>
  );
}
