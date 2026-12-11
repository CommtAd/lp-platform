import type { CSSProperties } from "react";

/**
 * クリスマス装飾（2026-12 の季節版）。`sakura-tokyo-christmas/page.tsx` の装飾を
 * スワイプ版の配色（生成り・墨・桜）に合わせて切り出したもの。
 *
 * 基本は桜色×白。ツリー・オーナメント・プレゼントにだけ緑と赤を差し色で使う
 * （文字・地色には使わない）。動きは付けない。
 * 位置はすべて設計幅390pxの固定座標（キャンバスごと拡縮されるので、どの表示幅でも同じ位置に出る）。
 * スライドの高さは固定なので、装飾は必ず absolute で置き、レイアウトの高さを変えないこと。
 */
export const XMAS_GREEN = "#3F7A55";
export const XMAS_RED = "#C8323C";

/** 6本枝の雪の結晶。 */
export function Snowflake({
  size = 14,
  color = "#FFFFFF",
  opacity = 1,
}: {
  size?: number;
  color?: string;
  opacity?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
      opacity={opacity}
      aria-hidden
    >
      {[0, 60, 120].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 12 12)`}>
          <path d="M12 2v20" />
          <path d="M9.4 4.4L12 6.6l2.6-2.2M9.4 19.6L12 17.4l2.6 2.2" />
        </g>
      ))}
    </svg>
  );
}

/**
 * スライドに散らす雪。親に `SNOW_BAND` を付けて置くと、地色の上・文字の下に描かれる。
 * [left, top, 大きさ, 不透明度]
 */
export type Flake = [left: number, top: number, size: number, opacity: number];
export function SnowScatter({ flakes, color = "#FFFFFF" }: { flakes: Flake[]; color?: string }) {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }}>
      {flakes.map(([left, top, size, opacity]) => (
        <span key={`${left}-${top}`} style={{ position: "absolute", left, top, lineHeight: 0 }}>
          <Snowflake size={size} color={color} opacity={opacity} />
        </span>
      ))}
    </div>
  );
}

/** 雪を置くスライドの共通スタイル（地色の上・文字の下に雪を描くため）。 */
export const SNOW_BAND: CSSProperties = { position: "relative", isolation: "isolate" };

/** 丸いオーナメント（金具＋ハイライト付き）。 */
export function Ornament({ size = 24, color }: { size?: number; color: string }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 20 24" aria-hidden>
      <rect x="7.2" y="0.6" width="5.6" height="4" rx="1" fill="#E9DCD2" stroke="#C9B8AC" strokeWidth="0.6" />
      <circle cx="10" cy="14" r="9.4" fill={color} />
      <path d="M2.2 12.6c2.6 1.6 13 1.6 15.6 0" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" fill="none" />
      <path d="M2.4 16.6c2.6 1.6 12.6 1.6 15.2 0" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="0.8" fill="none" />
      <ellipse cx="6.6" cy="10" rx="2.2" ry="3" fill="#FFFFFF" opacity="0.45" transform="rotate(-28 6.6 10)" />
    </svg>
  );
}

/**
 * 上端から糸で吊るしたオーナメント。親の上端を基準に absolute で置く。
 * [left, 糸の長さ, 玉の大きさ, 色]
 */
export type Hang = [left: number, length: number, size: number, color: string];
export function HangingOrnaments({ items, z = 2 }: { items: Hang[]; z?: number }) {
  return (
    <div aria-hidden style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: z, pointerEvents: "none" }}>
      {items.map(([left, length, size, color]) => (
        <div
          key={left}
          style={{
            position: "absolute",
            top: 0,
            left,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            filter: "drop-shadow(0 3px 4px rgba(90,30,50,0.22))",
          }}
        >
          <span style={{ width: 1, height: length, background: "rgba(255,255,255,0.85)" }} />
          <Ornament size={size} color={color} />
        </div>
      ))}
    </div>
  );
}

/** 小さなツリー（星・オーナメント付き）。 */
export function ChristmasTree({
  size = 40,
  color = XMAS_GREEN,
  ball = XMAS_RED,
  opacity = 1,
}: {
  size?: number;
  color?: string;
  ball?: string;
  opacity?: number;
}) {
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 32 40" opacity={opacity} aria-hidden>
      <path d="M16 6L7 17h4.5L5 26h5.5L3 35h26l-7.5-9H27l-6.5-9H25z" fill={color} />
      <rect x="13.8" y="35" width="4.4" height="4" rx="0.6" fill={color} opacity="0.75" />
      <path
        d="M16 0.6l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z"
        fill={ball}
        stroke={color}
        strokeWidth="0.5"
      />
      <circle cx="13" cy="15" r="1.3" fill={ball} />
      <circle cx="19.2" cy="21.5" r="1.4" fill={ball} />
      <circle cx="11.5" cy="27.5" r="1.4" fill={ball} />
      <circle cx="21.5" cy="31.5" r="1.4" fill={ball} />
      <circle cx="15.8" cy="31" r="1.1" fill={ball} />
    </svg>
  );
}

/** リボン付きのプレゼント箱。 */
export function GiftBox({
  size = 36,
  box = XMAS_RED,
  ribbon = "#FFFFFF",
}: {
  size?: number;
  box?: string;
  ribbon?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="3" y="13" width="26" height="17" rx="1.6" fill={box} />
      <rect x="1.6" y="9" width="28.8" height="6" rx="1.4" fill={box} />
      <rect x="1.6" y="13.4" width="28.8" height="1.6" fill="#000000" opacity="0.08" />
      <rect x="14" y="9" width="4" height="21" fill={ribbon} />
      <path d="M16 9c-3-6-9.5-6.4-9.6-3.2C6.3 8.6 11.5 9.4 16 9z" fill="none" stroke={ribbon} strokeWidth="2.2" />
      <path d="M16 9c3-6 9.5-6.4 9.6-3.2.1 2.8-5.1 3.6-9.6 3.2z" fill="none" stroke={ribbon} strokeWidth="2.2" />
    </svg>
  );
}

/**
 * 上端に掛けるガーランド（2つの弧＋ビーズ＋オーナメント）。幅は設計幅390pxいっぱい。
 * 親の上端に absolute で置く。`accent` は弧の点線の色（写真の上なら白、生成り地なら桜色）。
 */
export function Garland({ z = 1, accent }: { z?: number; accent: string }) {
  /* 弧の上のビーズ位置。弧は (0,2)→(195,2) と (195,2)→(390,2)、最下点 y=30。 */
  const arc = (t: number, x0: number) => {
    const x = x0 + 195 * t;
    const y = 2 + 4 * 28 * t * (1 - t);
    return [x, y] as const;
  };
  const beads = [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9].flatMap((t) => [arc(t, 0), arc(t, 195)]);
  const balls: [number, string][] = [
    [0.5, XMAS_RED],
    [0.25, "#FFFFFF"],
    [0.75, XMAS_GREEN],
  ];
  return (
    <svg
      width={390}
      height={46}
      viewBox="0 0 390 46"
      aria-hidden
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: z,
        pointerEvents: "none",
        filter: "drop-shadow(0 2px 3px rgba(90,30,50,0.25))",
      }}
    >
      <path d="M0 2Q97.5 58 195 2Q292.5 58 390 2" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.9" />
      <path d="M0 2Q97.5 58 195 2Q292.5 58 390 2" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="1 5" />
      {beads.map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r="2.2" fill="#FFFFFF" />
      ))}
      {[0, 195].flatMap((x0) =>
        balls.map(([t, color]) => {
          const [x, y] = arc(t, x0);
          return (
            <g key={`${x0}-${t}`}>
              <rect x={x - 2.4} y={y + 1} width="4.8" height="3" rx="0.8" fill="#E9DCD2" />
              <circle cx={x} cy={y + 9.5} r={t === 0.5 ? 7.5 : 6} fill={color} />
              <ellipse cx={x - 2.2} cy={y + 7.5} rx="1.6" ry="2.2" fill="#FFFFFF" opacity="0.5" />
            </g>
          );
        }),
      )}
      <path d="M195 2l-6 -1.5 1.5 6zM195 2l6 -1.5 -1.5 6z" fill={XMAS_RED} />
      <circle cx="195" cy="2.5" r="2.6" fill={XMAS_RED} />
    </svg>
  );
}
