/**
 * STUDIO IVY 藤沢店 — 2026 CHRISTMAS CAMPAIGN（アンケートLP）の配色・書体。
 *
 * 公式サイト（https://www.pilates-ivy.jp/studio/fujisawa）のトーンに合わせる。
 *   - 白地＋淡いピンクベージュ／淡いブルーの面。グレーの本文。ロゴのブルーを差し色に。
 *   - 装飾は足さない。顧客から「トーンと装飾でAI生成感が強い」との指摘を受け、
 *     ガーランド・オーナメント・きらめき・金箔アニメ・発光・多重の金縁などは撤去した。
 *     クリスマスはキャンペーン名と特典の言葉で伝える。
 *   - 見出しの英字は、公式と同じ「ロゴの2つの青い点＋大文字の英字」の小さなラベルだけ。
 */
export const C = {
  /** 塗りのボタン・白文字を載せる面。白文字で4.5:1以上。 */
  blue: "#3B7BA6",
  blueDeep: "#275A7D",
  /** 公式サイト・ロゴのブルー。点や細い罫など、文字以外の差し色に。 */
  blueBrand: "#4E94BF",
  /** 公式サイトの淡いピンクベージュ。 */
  blush: "#F7F1EE",
  /** 淡いブルーの面。 */
  mist: "#EEF4F8",
  white: "#FFFFFF",
  line: "#E3E3E3",
  /** 見出し・本文。公式サイトと同じグレー系。 */
  /**
   * クリスマスの差し色。深緑はキャンペーン枠・クロージングの面、赤は点・ラベル・
   * リボン柄の帯・FVコピーの1行・柊に使う（「もっとクリスマス感を」との要望で拡大）。
   * 面と色で伝え、ガーランド・オーナメント・きらめき等の装飾は盛り直さないこと。
   * どちらも白文字で4.5:1以上。
   */
  holly: "#B4434C",
  pine: "#2F5E4E",
  ink: "#4A4A4A",
  inkSoft: "#707070",
} as const;

export const FONT = {
  /** 英字ラベル・数字。公式サイトと同じ Cormorant（立体）。 */
  serifEn: "'Cormorant Garamond', 'Cormorant', serif",
  mincho: "'Shippori Mincho', serif",
  gothic: "'Zen Kaku Gothic New', sans-serif",
} as const;
