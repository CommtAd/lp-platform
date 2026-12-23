import type { ReactNode } from "react";
import type { BodyIllustName } from "./config";

/**
 * LPで描いた線画。写真素材に頼らず、同じ線幅・同じ人体比率で揃える。
 *   - BodyIllust: 解決の提案（肩こり／猫背／腰）。セージの線で人体、オレンジで「気になる場所」。
 *   - Ume / Mizuhiki: 新春の飾り。派手にしないよう細い線と小さめのサイズで置く。
 *   - Ticket: キャンペーンのレッスンチケット。
 * 顔・表情は描かない（イラストが主張しすぎないように）。
 */

export function BodyIllust({ name, size = 88, line, accent }: { name: BodyIllustName; size?: number; line: string; accent: string }) {
  const body = { fill: "none", stroke: line, strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const mark = { fill: "none", stroke: accent, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const spot = { fill: accent, fillOpacity: 0.25, stroke: "none" };
  const floor = <path d="M20 93H80" stroke={line} strokeOpacity={0.35} strokeWidth={1.5} strokeLinecap="round" />;

  let g: ReactNode = null;
  switch (name) {
    /* 正面から。肩が上がり、首の付け根に負担。 */
    case "shoulder":
      g = (
        <>
          {floor}
          <circle cx={50} cy={18} r={8} {...body} />
          <path d="M50 26V58" {...body} />
          <path d="M33 33Q42 27 50 29Q58 27 67 33" {...body} />
          <path d="M33 33L29 52L31 64" {...body} />
          <path d="M67 33L71 52L69 64" {...body} />
          <path d="M50 58L42 92M50 58L58 92" {...body} />
          <circle cx={38} cy={31} r={7} {...spot} />
          <circle cx={62} cy={31} r={7} {...spot} />
          <path d="M34 22L38 26M66 22L62 26" {...mark} />
        </>
      );
      break;
    /* 横から。頭が前に出て、背中が丸い。 */
    case "nekoze":
      g = (
        <>
          <path d="M50 6V93" stroke={line} strokeOpacity={0.35} strokeWidth={1.2} strokeDasharray="3 3" />
          {floor}
          <circle cx={39} cy={20} r={7} {...body} />
          <path d="M44 27C56 31 59 44 53 57" {...body} />
          <path d="M47 31L42 44L41 56" {...body} />
          <path d="M53 57L54 74L52 91L45 92" {...body} />
          <path d="M57 29C65 35 65 45 60 53" {...mark} />
        </>
      );
      break;
    /* 横から。前かがみで腰に負担。 */
    case "waist":
      g = (
        <>
          {floor}
          <circle cx={30} cy={30} r={7} {...body} />
          <path d="M36 35C46 38 56 44 62 54" {...body} />
          <path d="M42 38L36 52L34 62" {...body} />
          <path d="M62 54L60 73L62 92L69 92" {...body} />
          <circle cx={63} cy={56} r={9} {...spot} />
          <path d="M74 48L79 44M76 56H82M74 64L79 68" {...mark} />
        </>
      );
      break;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden role="presentation">
      {g}
    </svg>
  );
}

/** 梅の花（五弁）。 */
export function Ume({ size = 28, color, center }: { size?: number; color: string; center: string }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden role="presentation">
      {petals.map((deg) => (
        <circle key={deg} cx={20} cy={11} r={7.5} fill={color} transform={`rotate(${deg} 20 20)`} />
      ))}
      <circle cx={20} cy={20} r={4} fill={center} />
    </svg>
  );
}

/** 水引（あわじ結びを簡略化した細い線）。横長の飾り罫として使う。 */
export function Mizuhiki({ width = 120, color }: { width?: number; color: string }) {
  const s = { fill: "none", stroke: color, strokeWidth: 1.4, strokeLinecap: "round" as const };
  return (
    <svg width={width} height={width * 0.22} viewBox="0 0 120 26" aria-hidden role="presentation">
      <path d="M2 13H42" {...s} />
      <path d="M78 13H118" {...s} />
      <path d="M2 17H40" {...s} strokeOpacity={0.55} />
      <path d="M80 17H118" {...s} strokeOpacity={0.55} />
      <path d="M42 13C48 2 58 4 60 13C62 22 72 24 78 13" {...s} />
      <path d="M42 13C48 24 58 22 60 13C62 4 72 2 78 13" {...s} />
      <circle cx={60} cy={13} r={2.2} fill={color} />
    </svg>
  );
}

/** レッスンチケット。左右に半円の切り欠き、点線のミシン目。 */
export function Ticket({ children, bg, line, width = 150 }: { children: ReactNode; bg: string; line: string; width?: number }) {
  return (
    <div style={{ position: "relative", width, height: 64, display: "flex" }}>
      <svg width={width} height={64} viewBox={`0 0 ${width} 64`} style={{ position: "absolute", inset: 0 }} aria-hidden role="presentation">
        <path
          d={`M6 2H${width - 6}A4 4 0 0 1 ${width - 2} 6V24A8 8 0 0 0 ${width - 2} 40V58A4 4 0 0 1 ${width - 6} 62H6A4 4 0 0 1 2 58V40A8 8 0 0 0 2 24V6A4 4 0 0 1 6 2Z`}
          fill={bg}
          stroke={line}
          strokeWidth={1.4}
        />
        <path d={`M${width - 38} 8V56`} stroke={line} strokeWidth={1.2} strokeDasharray="3 3" />
      </svg>
      <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center", paddingRight: 36 }}>{children}</div>
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 38, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ writingMode: "vertical-rl", fontSize: 9, letterSpacing: "0.12em", color: line, fontWeight: 700 }}>TICKET</span>
      </div>
    </div>
  );
}

/* ── MVの丸アイコン（線画＋淡い塗り） ───────────────────────── */

export type FeatureIconName = "woman" | "group" | "sprout";

/** 4方向に光る小さなきらめき。 */
function sparkle(x: number, y: number, s: number) {
  return `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`;
}

export function FeatureIcon({ name, size = 48, line, fill }: { name: FeatureIconName; size?: number; line: string; fill: string }) {
  const common = { fill: "none", stroke: line, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden style={{ display: "block" }}>
      {name === "woman" && (
        <g {...common}>
          {/* 肩・服 */}
          <path d="M14 56 C15 48 21 44 26 43 L36 43 C41 44 46 48 47 56" fill={fill} />
          {/* 首 */}
          <path d="M26 43 L27 35 M35 43 L35 35" />
          {/* 髪（後ろ）とお団子 */}
          <path d="M22 22 C21 12 33 7 40 13 C44 17 44 25 41 31 C39 34 37 35 35 35" fill={fill} />
          <circle cx={44.5} cy={25} r={5} fill={fill} />
          <path d="M41.5 21.5 C44 23 45 26 44 29" />
          {/* 横顔 */}
          <path d="M22 22 C20 24 19 26 18 28 L20 29 L19.5 31.5 C20 33 22 34 24 34 L27 35" />
          {/* 閉じた目 */}
          <path d="M23 24.5 Q24.5 25.8 26 24.8" />
        </g>
      )}
      {name === "group" && (
        <g {...common}>
          {/* 後ろの2人 */}
          <path d="M5 44 C6 38 10 35 15 35 C20 35 24 38 24 42" fill={fill} />
          <circle cx={15} cy={24} r={7} fill="#FFFFFF" />
          <path d="M8 23 C8 16 13 14 17 15 C21 16 23 19 22 24 C19 21 13 20 8 23 Z" fill={fill} />
          <path d="M12.5 27 Q15 29 17.5 27" />
          <path d="M55 44 C54 38 50 35 45 35 C40 35 36 38 36 42" fill={fill} />
          <circle cx={45} cy={24} r={7} fill="#FFFFFF" />
          <path d="M38 23 C38 16 43 14 47 15 C51 16 53 19 52 24 C49 21 43 20 38 23 Z" fill={fill} />
          <path d="M42.5 27 Q45 29 47.5 27" />
          {/* 手前の1人 */}
          <path d="M16 56 C17 47 23 43 30 43 C37 43 43 47 44 56" fill={fill} />
          <circle cx={30} cy={31} r={8.5} fill="#FFFFFF" />
          <path d="M21.5 31 C21 22 27 19 31 20 C36 21 39 25 38.5 31 C35 27 27 26 21.5 31 Z" fill={fill} />
          <path d="M27 34.5 Q30 37 33 34.5" />
        </g>
      )}
      {name === "sprout" && (
        <g {...common}>
          <path d="M30 52 L30 31" />
          <path d="M30 36 C21 36 15 30 15 24 C23 23 30 28 30 36 Z" fill={fill} />
          <path d="M30 31 C30 22 37 16 46 17 C46 25 40 31 30 31 Z" fill={fill} />
          <path d="M20 52 L40 52" />
          <path d={sparkle(13, 12, 4.5)} fill={line} stroke="none" />
          <path d={sparkle(48, 41, 3.5)} fill={line} stroke="none" />
        </g>
      )}
    </svg>
  );
}

/** 桜の花（5枚の花弁の先に切れ込み）。新春キャンペーンの帯の両端に置く。 */
export function Sakura({ size = 28 }: { size?: number }) {
  const petal = "M0 -2 C -5.5 -6 -6 -13 -2.6 -17 L 0 -14.6 L 2.6 -17 C 6 -13 5.5 -6 0 -2 Z";
  return (
    <svg aria-hidden width={size} height={size} viewBox="-20 -20 40 40" style={{ display: "block" }}>
      <defs>
        <radialGradient id="sakura-petal" cx="0" cy="0" r="18" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F2B8C2" />
          <stop offset="0.55" stopColor="#F9D9DE" />
          <stop offset="1" stopColor="#FCEAEC" />
        </radialGradient>
      </defs>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={petal} transform={`rotate(${a})`} fill="url(#sakura-petal)" stroke="#E7A6B1" strokeWidth={0.6} />
      ))}
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={`s${a}`} transform={`rotate(${a + 36})`}>
          <line x1={0} y1={0} x2={0} y2={-6.5} stroke="#D9707F" strokeWidth={0.8} />
          <circle cx={0} cy={-7} r={1.1} fill="#E9B24F" />
        </g>
      ))}
      <circle r={2.2} fill="#E98A98" />
    </svg>
  );
}
