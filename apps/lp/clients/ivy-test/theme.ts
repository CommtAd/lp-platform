/**
 * STUDIO IVY 藤沢店 — 2026 CHRISTMAS CAMPAIGN（アンケートLP）の配色・書体。
 *
 * 既存の ivy-fujisawa（ブランド青系）とは**独立したデザイン**。混ぜない。
 * 指定パレット: ボルドー #852C39 / シャンパンゴールド #C5A46D /
 *               アイボリー #FAF5EB / 深緑 #304B40。
 */
export const C = {
  bordeaux: "#852C39",
  bordeauxDeep: "#5C1B26",
  gold: "#C5A46D",
  goldLight: "#E6D3A6",
  /** アイボリー地に載せる小さな金文字用。#C5A46D は白地で2.2:1しか出ない。 */
  goldDeep: "#8A6A32",
  ivory: "#FAF5EB",
  ivoryDeep: "#F1E8D6",
  green: "#304B40",
  greenDeep: "#213730",
  ink: "#3A2A2C",
  inkSoft: "#6B5557",
} as const;

export const FONT = {
  /** 英字の筆記体風セリフ。見出しの飾り・キッカー用。 */
  script: "'Cormorant Garamond', 'Playfair Display', serif",
  mincho: "'Shippori Mincho', serif",
  gothic: "'Zen Kaku Gothic New', sans-serif",
} as const;

export const GOLD_GRAD =
  "linear-gradient(135deg, #EAD9AE 0%, #C5A46D 48%, #A98445 100%)";
