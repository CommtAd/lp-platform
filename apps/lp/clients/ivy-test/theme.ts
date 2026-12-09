/**
 * STUDIO IVY 藤沢店 — 2026 CHRISTMAS CAMPAIGN（アンケートLP）の配色・書体。
 *
 * 公式サイト（https://www.pilates-ivy.jp/studio/fujisawa）のブランドに寄せた
 * 「白とブルーの、雪のクリスマス」。顧客から「ブランドイメージとかけ離れている」
 * との指摘を受け、当初のボルドー×深緑から置き換えた。
 *   - 主色はロゴと同じブルー系（公式 #4E94BF）。白文字を載せる地は濃いめに振る。
 *   - 地は白〜淡いピンクベージュ（公式のグラデーション背景に合わせる）。
 *   - 本文グレーは公式と同じ #707070 系。
 *   - シャンパンゴールドはクリスマスのアクセントとして残す（公式にも金の差し色あり）。
 */
export const C = {
  /** 白文字を載せる地・見出し。白文字で4.5:1以上。 */
  blue: "#3B7BA6",
  blueDeep: "#275A7D",
  /** 公式サイトのブランドブルー。面には使わず差し色に。 */
  blueBrand: "#4E94BF",
  gold: "#C5A46D",
  goldLight: "#E6D3A6",
  /** 白地に載せる小さな金文字用。#C5A46D は白地で2.2:1しか出ない。 */
  goldDeep: "#8A6A32",
  snow: "#FCFAF8",
  /** 公式サイトの淡いピンクベージュ。 */
  blush: "#F4EDE8",
  navy: "#2F5573",
  navyDeep: "#21405A",
  ink: "#454545",
  inkSoft: "#707070",
} as const;

export const FONT = {
  /** 英字の筆記体風セリフ。見出しの飾り・キッカー用。 */
  script: "'Cormorant Garamond', 'Playfair Display', serif",
  mincho: "'Shippori Mincho', serif",
  gothic: "'Zen Kaku Gothic New', sans-serif",
} as const;

export const GOLD_GRAD =
  "linear-gradient(135deg, #EAD9AE 0%, #C5A46D 48%, #A98445 100%)";
