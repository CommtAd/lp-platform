/**
 * STUDIO IVY 藤沢店 — 2026 CHRISTMAS CAMPAIGN（アンケートLP）の配色・書体。
 *
 * 参考デザイン（https://la-pilates-xmascampaign-lp001.netlify.app/）の方向に合わせ、
 * 生成り × シャンパンゴールド × 深紅 のクリスマスらしいトーンで組む。
 *   - 地は生成り、カードはアイボリー→淡いサンドのごく薄いグラデーション＋細い金罫。
 *   - 見出しの英字は「Christmas」を金のグラデーション文字、「Campaign」を筆記体。
 *   - 質問の見出し帯・CTA・価格は深紅。
 * 画像素材は参考サイトから流用しない（CLAUDE.md §11）。柊・リボン・オーナメントは
 * Heading.tsx の SVG で自作している。
 */
export const C = {
  /** ページの地。 */
  cream: "#F8F4ED",
  /** カードの面。 */
  ivory: "#FFFDF8",
  sand: "#F3E9D7",
  /** 細い罫・枠の金。文字には使わない（白地で3:1未満）。 */
  gold: "#C9A961",
  goldMid: "#B08A3F",
  /** 金色の文字（小さい文字も読めるよう濃く）。生成り地で4.5:1以上。 */
  goldText: "#8A6A2C",
  /** 深紅。白文字で4.5:1以上。 */
  red: "#A51C30",
  redDeep: "#8A0F23",
  /** 柊の葉・もみの枝。 */
  pine: "#2F5E4E",
  line: "#E6D9BF",
  white: "#FFFFFF",
  ink: "#3A2E1F",
  inkSoft: "#6B5D4A",
} as const;

/** 金のグラデーション（文字・メダル用）。 */
export const GOLD_TEXT =
  "linear-gradient(100deg, #9C7A35 0%, #D9BE7A 24%, #F3E4B5 46%, #C9A961 68%, #8F6E2E 100%)";
export const GOLD_LINE = `linear-gradient(90deg, ${C.goldMid} 0%, #D9BE7A 50%, ${C.goldMid} 100%)`;
export const RED_GRAD = `linear-gradient(180deg, #B8122F 0%, ${C.redDeep} 100%)`;
export const CARD_GRAD = `linear-gradient(180deg, ${C.ivory} 0%, #F7EEDC 100%)`;

export const FONT = {
  /** 英字の見出し・数字。 */
  serifEn: "'Cormorant Garamond', 'Cormorant', serif",
  /** 筆記体。「Campaign」「Message」など1語だけの飾り見出しに。 */
  script: "'Great Vibes', cursive",
  mincho: "'Shippori Mincho', serif",
  gothic: "'Zen Kaku Gothic New', sans-serif",
} as const;
