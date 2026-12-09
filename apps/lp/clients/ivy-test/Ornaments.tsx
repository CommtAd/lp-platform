import type { CSSProperties } from "react";

/**
 * クリスマス装飾（リボン・オーナメント・雪の結晶・ギフトボックス・雪・光）。
 * すべて純粋なSVG／CSSで、画像ファイルは使わない（表示速度のため）。
 * フックを持たないので、サーバー／クライアントのどちらからも使える。
 * アニメーションの定義は styles.ts にある。
 */

/** 疑似乱数（seed固定）。SSRとクライアントで同じ並びになる。 */
function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ── リボン（蝶結び） ─────────────────────────────────── */

export function Bow({
  width = 96,
  tone = "gold",
  style,
}: {
  width?: number;
  tone?: "gold" | "blue";
  style?: CSSProperties;
}) {
  const id = `bow-${tone}`;
  const stops =
    tone === "gold"
      ? ["#F1E3BC", "#C5A46D", "#98763A"]
      : ["#7DB4D8", "#3B7BA6", "#275A7D"];
  return (
    <svg
      width={width}
      height={(width * 80) / 120}
      viewBox="0 0 120 80"
      aria-hidden="true"
      style={{ display: "block", ...style }}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={stops[0]} />
          <stop offset="0.5" stopColor={stops[1]} />
          <stop offset="1" stopColor={stops[2]} />
        </linearGradient>
      </defs>
      {/* 尾 */}
      <path d="M56 48 L36 78 L52 72 L61 52 Z" fill={`url(#${id})`} />
      <path d="M64 48 L84 78 L68 72 L59 52 Z" fill={`url(#${id})`} />
      {/* ループ */}
      <path
        d="M60 44 C42 8 6 6 8 34 C10 60 44 58 60 44 Z"
        fill={`url(#${id})`}
      />
      <path
        d="M60 44 C78 8 114 6 112 34 C110 60 76 58 60 44 Z"
        fill={`url(#${id})`}
      />
      <path
        d="M58 43 C44 22 22 20 20 34 C19 48 42 50 58 43"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
      <path
        d="M62 43 C76 22 98 20 100 34 C101 48 78 50 62 43"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
      {/* 結び目 */}
      <rect x="51" y="35" width="18" height="17" rx="6" fill={`url(#${id})`} />
      <rect
        x="51"
        y="35"
        width="18"
        height="17"
        rx="6"
        fill="none"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1"
      />
    </svg>
  );
}

/* ── ゴールドのオーナメント ───────────────────────────── */

export function Bauble({
  size = 30,
  string = 40,
  tone = "gold",
  style,
}: {
  size?: number;
  /** 吊り紐の長さ(px)。 */
  string?: number;
  tone?: "gold" | "blue" | "green";
  style?: CSSProperties;
}) {
  const id = `bb-${tone}`;
  const stops = {
    gold: ["#F6EBC9", "#C5A46D", "#8E6C30"],
    blue: ["#A9D0EA", "#3B7BA6", "#1F4A68"],
    green: ["#5F8573", "#304B40", "#16261F"],
  }[tone];
  const r = size / 2;
  const total = string + size + 8;
  return (
    <svg
      width={size}
      height={total}
      viewBox={`0 0 ${size} ${total}`}
      aria-hidden="true"
      style={{ display: "block", ...style }}
    >
      <defs>
        <radialGradient id={id} cx="0.34" cy="0.3" r="0.8">
          <stop offset="0" stopColor={stops[0]} />
          <stop offset="0.5" stopColor={stops[1]} />
          <stop offset="1" stopColor={stops[2]} />
        </radialGradient>
      </defs>
      <line
        x1={r}
        y1="0"
        x2={r}
        y2={string}
        stroke="#C5A46D"
        strokeWidth="1"
      />
      <rect
        x={r - 4}
        y={string}
        width="8"
        height="7"
        rx="1.5"
        fill="#C5A46D"
      />
      <circle cx={r} cy={string + 7 + r} r={r} fill={`url(#${id})`} />
      <ellipse
        cx={r - r * 0.32}
        cy={string + 7 + r - r * 0.36}
        rx={r * 0.28}
        ry={r * 0.18}
        fill="rgba(255,255,255,0.55)"
        transform={`rotate(-30 ${r - r * 0.32} ${string + 7 + r - r * 0.36})`}
      />
    </svg>
  );
}

/* ── 雪の結晶 ─────────────────────────────────────────── */

export function Crystal({
  size = 16,
  color = "currentColor",
  strokeWidth = 1,
  style,
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-12 -12 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: "block", ...style }}
    >
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 0V-10" />
          <path d="M-2.8 -7.4L0 -4.6L2.8 -7.4" />
        </g>
      ))}
    </svg>
  );
}

/* ── ギフトボックス ───────────────────────────────────── */

export function GiftBox({
  size = 44,
  box = "#C5A46D",
  ribbon = "#FFFFFF",
  style,
}: {
  size?: number;
  box?: string;
  ribbon?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      style={{ display: "block", ...style }}
    >
      <rect x="8" y="22" width="32" height="22" rx="1.5" fill={box} />
      <rect x="5" y="15" width="38" height="9" rx="1.5" fill={box} />
      <rect x="5" y="15" width="38" height="9" rx="1.5" fill="rgba(255,255,255,0.18)" />
      <rect x="21" y="15" width="6" height="29" fill={ribbon} />
      <path
        d="M24 15 C18 4 8 6 11 12 C13 16 21 15 24 15 Z"
        fill={ribbon}
      />
      <path
        d="M24 15 C30 4 40 6 37 12 C35 16 27 15 24 15 Z"
        fill={ribbon}
      />
    </svg>
  );
}

/* ── 雪 ───────────────────────────────────────────────── */

/**
 * ゆっくり舞う雪。transform と opacity だけを動かす（再描画を起こさない）。
 * `fall` は落下距離(px)。置く領域の高さに合わせる。
 * 動きを減らす設定（prefers-reduced-motion）では止まる。
 */
export function SnowField({
  count = 14,
  fall = 600,
  seed = 7,
  tone = "light",
}: {
  count?: number;
  fall?: number;
  seed?: number;
  tone?: "light" | "gold" | "blue";
}) {
  const r = rng(seed);
  const flakes = Array.from({ length: count }, (_, i) => {
    const crystal = i % 4 === 0;
    const size = crystal ? 11 + r() * 8 : 3 + r() * 5;
    return {
      i,
      crystal,
      size,
      left: r() * 100,
      dx: (r() - 0.5) * 70,
      dur: 14 + r() * 12,
      delay: r() * 24,
      o: 0.35 + r() * 0.5,
    };
  });
  /** blue は明るい地用（白い雪は見えないため、ブランドブルーを淡くして降らせる）。 */
  const color = { light: "#FFFFFF", gold: "#E6D3A6", blue: "#9CC4E0" }[tone];
  return (
    <div className="xs-snow" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.i}
          className="xs-flake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDuration: `${f.dur}s`,
              animationDelay: `-${f.delay}s`,
              ["--dx" as string]: `${f.dx}px`,
              ["--fall" as string]: `${fall}px`,
              ["--o" as string]: f.o,
              color,
            } as CSSProperties
          }
        >
          {f.crystal ? (
            <Crystal size={f.size} strokeWidth={1.3} />
          ) : (
            <i
              style={{
                display: "block",
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${color} 0 35%, rgba(255,255,255,0) 72%)`,
              }}
            />
          )}
        </span>
      ))}
    </div>
  );
}

/* ── 控えめな光（ボケ） ───────────────────────────────── */

export function Lights({
  items,
}: {
  items: { x: number; y: number; size: number; delay?: number }[];
}) {
  return (
    <div className="xs-lights" aria-hidden="true">
      {items.map((p, i) => (
        <span
          key={i}
          className="xs-light"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay ?? 0}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ── 罫＋結晶の区切り ─────────────────────────────────── */

export function Divider({
  color = "#C5A46D",
  style,
}: {
  color?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        color,
        ...style,
      }}
    >
      <span style={{ flex: 1, height: 1, background: color, opacity: 0.55 }} />
      <Crystal size={14} strokeWidth={1.2} />
      <span style={{ flex: 1, height: 1, background: color, opacity: 0.55 }} />
    </div>
  );
}

/* ── きらめき（4芒星） ────────────────────────────────── */

export function Sparkles({
  items,
  color = "#F6E8BE",
}: {
  items: { x: number; y: number; size: number; delay?: number }[];
  color?: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 3 }}
    >
      {items.map((p, i) => (
        <svg
          key={i}
          className="xs-spark"
          width={p.size}
          height={p.size}
          viewBox="-10 -10 20 20"
          style={{
            left: p.x,
            top: p.y,
            animationDelay: `${p.delay ?? 0}s`,
          }}
        >
          <path
            d="M0 -10 C1.2 -3.4 3.4 -1.2 10 0 C3.4 1.2 1.2 3.4 0 10 C-1.2 3.4 -3.4 1.2 -10 0 C-3.4 -1.2 -1.2 -3.4 0 -10Z"
            fill={color}
          />
        </svg>
      ))}
    </div>
  );
}

/* ── ガーランド（金の紐・松葉・ベリー・吊りオーナメント） ───────── */

/**
 * FV上部に渡すガーランド。幅390pxのキャンバスに合わせた固定寸法。
 * 紐の曲線（2次ベジェ）上に松葉とベリーを並べ、外側にオーナメントを吊るす。
 */
export function Garland({ width = 390 }: { width?: number }) {
  const H = 84;
  const P0 = [-6, 8];
  const P1 = [width / 2, 66];
  const P2 = [width + 6, 8];
  const at = (t: number) => {
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    return [
      a * P0[0] + b * P1[0] + c * P2[0],
      a * P0[1] + b * P1[1] + c * P2[1],
    ];
  };
  const slope = (t: number) => {
    const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
    const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  };

  const leaves = Array.from({ length: 26 }, (_, i) => i / 25);
  const berries = [0.06, 0.2, 0.34, 0.43, 0.57, 0.66, 0.8, 0.94];
  const baubles: {
    t: number;
    len: number;
    r: number;
    tone: "gold" | "blue" | "green" | "champagne";
  }[] = [
    { t: 0.045, len: 28, r: 11, tone: "gold" },
    { t: 0.115, len: 10, r: 7, tone: "green" },
    { t: 0.885, len: 12, r: 7.5, tone: "blue" },
    { t: 0.955, len: 30, r: 11.5, tone: "gold" },
  ];
  const grads = {
    gold: ["#F6EBC9", "#C5A46D", "#8E6C30"],
    blue: ["#B5D7EE", "#4E94BF", "#1F4A68"],
    green: ["#6F9783", "#304B40", "#16261F"],
    champagne: ["#FFFFFF", "#EAD9AE", "#B89658"],
  } as const;

  const [cx, cy] = at(0.5);

  return (
    <svg
      aria-hidden="true"
      width={width}
      height={H}
      viewBox={`0 0 ${width} ${H}`}
      style={{ display: "block" }}
    >
      <defs>
        {(Object.keys(grads) as (keyof typeof grads)[]).map((k) => (
          <radialGradient key={k} id={`gar-${k}`} cx="0.34" cy="0.3" r="0.8">
            <stop offset="0" stopColor={grads[k][0]} />
            <stop offset="0.5" stopColor={grads[k][1]} />
            <stop offset="1" stopColor={grads[k][2]} />
          </radialGradient>
        ))}
        <linearGradient id="gar-rope" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B58E4C" />
          <stop offset="0.5" stopColor="#F1E3BC" />
          <stop offset="1" stopColor="#B58E4C" />
        </linearGradient>
      </defs>

      {/* 松葉 */}
      {leaves.map((t, i) => {
        const [x, y] = at(t);
        const a = slope(t);
        return (
          <g key={`l${i}`} transform={`translate(${x} ${y}) rotate(${a})`}>
            <ellipse cx="0" cy="-3" rx="8" ry="2.5" transform="rotate(-38)" fill="#3F6657" />
            <ellipse cx="0" cy="3" rx="8" ry="2.5" transform="rotate(38)" fill="#2C4C3F" />
          </g>
        );
      })}

      {/* 紐 */}
      <path
        d={`M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`}
        fill="none"
        stroke="url(#gar-rope)"
        strokeWidth="1.6"
      />

      {/* ベリー */}
      {berries.map((t) => {
        const [x, y] = at(t);
        return (
          <g key={`b${t}`}>
            <circle cx={x} cy={y + 2} r="3.2" fill="#B8434F" />
            <circle cx={x - 1} cy={y + 1} r="0.9" fill="rgba(255,255,255,0.7)" />
          </g>
        );
      })}

      {/* 吊りオーナメント */}
      {baubles.map((b) => {
        const [x, y] = at(b.t);
        const top = y + b.len;
        return (
          <g key={b.t}>
            <line x1={x} y1={y} x2={x} y2={top} stroke="#C5A46D" strokeWidth="1" />
            <rect x={x - 3.4} y={top} width="6.8" height="5.5" rx="1.2" fill="#C5A46D" />
            <circle cx={x} cy={top + 5.5 + b.r} r={b.r} fill={`url(#gar-${b.tone})`} />
            <ellipse
              cx={x - b.r * 0.3}
              cy={top + 5.5 + b.r - b.r * 0.34}
              rx={b.r * 0.26}
              ry={b.r * 0.16}
              fill="rgba(255,255,255,0.6)"
              transform={`rotate(-30 ${x - b.r * 0.3} ${top + 5.5 + b.r - b.r * 0.34})`}
            />
          </g>
        );
      })}

      {/* 中央の星 */}
      <g transform={`translate(${cx} ${cy + 15})`}>
        <line x1="0" y1="-15" x2="0" y2="-7" stroke="#C5A46D" strokeWidth="1" />
        <path
          d="M0 -9 L2.6 -2.8 L9 -2.4 L4 1.8 L5.6 8 L0 4.4 L-5.6 8 L-4 1.8 L-9 -2.4 L-2.6 -2.8 Z"
          fill="url(#gar-champagne)"
          stroke="#B58E4C"
          strokeWidth="0.6"
        />
      </g>
    </svg>
  );
}

/* ── 四隅の飾り（額縁用） ─────────────────────────────── */

export function FrameCorners({
  inset = 9,
  color = "#E6D3A6",
  size = 14,
}: {
  inset?: number;
  color?: string;
  size?: number;
}) {
  const pos: CSSProperties[] = [
    { top: inset, left: inset },
    { top: inset, right: inset, transform: "scaleX(-1)" },
    { bottom: inset, left: inset, transform: "scaleY(-1)" },
    { bottom: inset, right: inset, transform: "scale(-1,-1)" },
  ];
  return (
    <>
      {pos.map((p, i) => (
        <svg
          key={i}
          aria-hidden="true"
          width={size}
          height={size}
          viewBox="0 0 14 14"
          fill="none"
          stroke={color}
          strokeWidth="1"
          style={{ position: "absolute", ...p }}
        >
          <path d="M0.5 13 V0.5 H13" />
          <path d="M4 4 L7 7" />
          <rect x="3" y="3" width="3.4" height="3.4" transform="rotate(45 4.7 4.7)" fill={color} stroke="none" />
        </svg>
      ))}
    </>
  );
}
