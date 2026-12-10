import type { ClientStatus } from "@shared/index";

/**
 * STUDIO IVY 藤沢店 — 2026 CHRISTMAS CAMPAIGN（アンケートLP）。
 *
 * 12月のクリスマス訴求に特化した新デザイン。**変えたのは見せ方と訴求表現だけ**で、
 * キャンペーン内容・料金・特典の条件・店舗情報・予約URLは本番LP
 * （`ivy-fujisawa`、https://fitness-lp.commitad.com/ivy-fujisawa）と同一。
 *
 * 入れていないもの（指示により禁止）:
 *   - 残席数・カウントダウンタイマー・「終了まであと◯日」
 * 期限は顧客確認済みの「12月25日までのご予約（来店日は期間外でも適用）」だけ。
 * 公式で確認できていない期限や残数は、推測で足さないこと。
 *
 * 導線: FV／アンケート完了画面／クロージング の3箇所のCTAが、すべて
 * `cta.url`（公式と同じ予約システム）へ遷移する。ページ内フォームは持たない
 * ため、`scripts/check-rules.ts` の FORM_EXEMPT に登録している。
 */

const ASSET = "/clients/ivy-fujisawa-xmas";

export interface SurveyQuestion {
  /** 結果画面で「あなたが選んだこと」の見出しに使う短い名前。 */
  label: string;
  question: string;
  options: string[];
}

const config = {
  slug: "ivy-fujisawa-xmas",
  status: "draft" as ClientStatus,

  meta: {
    title:
      "【藤沢店限定 クリスマスキャンペーン】初回体験0円｜完全個室のマンツーマンピラティス｜STUDIO IVY 藤沢店",
    description:
      "藤沢駅徒歩5分・完全個室のマンツーマンピラティス STUDIO IVY 藤沢店のクリスマスキャンペーン。通常4,500円の初回体験レッスンが0円、ご入会で入会金無料＆ピラティスソックスプレゼント。",
    ogpImage: `${ASSET}/manman.jpg`,
  },

  hero: {
    /** FV上部のキャッチ（明朝）。 */
    copy: ["この冬、", "自分の身体と", "向き合う時間を。"],
    /** 「Christmas Campaign」の下の和文。 */
    titleJa: "スタジオアイビー藤沢店 クリスマスキャンペーン",
    tagline: "藤沢駅徒歩5分・完全個室のマンツーマンピラティス",
    photo: {
      src: `${ASSET}/manman.jpg`,
      alt: "ピラティスマシンの上で、インストラクターにマンツーマンで指導を受ける様子",
      position: "50% 0%",
    },
  },

  offer: {
    /** カード上部の「── ◯◯ ──」。 */
    cardLabel: "クリスマスキャンペーン",
    /** カード右上の深紅のリボンタグ。 */
    ribbon: { head: "期間限定", text: "12月25日までのご予約" },
    /** 金のメダルの文字（最後の行が大きくなる）。 */
    medal: ["クリスマス", "限定", "特典"],
    sublabel: "完全個室・マンツーマン",
    label: "初回体験レッスン",
    campaign: "通常4,500円の初回体験レッスンが0円",
    was: "通常4,500円",
    now: "0",
    nowUnit: "円",
    giftLead: "さらに、ご入会の方に2つの特典",
    gifts: [
      { no: "特典 1", text: "入会金無料" },
      { no: "特典 2", text: "ピラティスソックス\nプレゼント" },
    ],
    /** 体験の特典ではなく入会特典であることの明示（有利誤認の防止）。 */
    note: "※体験後にご入会された方が対象です。",
    /** オファーカード最下段の注記。入会特典の対象と、予約日基準の適用を明示。 */
    cardNote: "※入会特典は体験後にご入会された方が対象です。\n※12月25日までのご予約なら、ご来店日が期間外でも適用。",
    /** 回答完了画面の「キャンペーン概要」。 */
    info: [
      { k: "ご予約期限", v: "12月25日まで\n（来店日は期間外もOK）" },
      { k: "体験内容", v: "完全個室・マンツーマン\n1回50分" },
      { k: "入会特典 1", v: "入会金無料" },
      { k: "入会特典 2", v: "ピラティスソックス\nプレゼント" },
    ],
  },

  survey: {
    heading: ["3つの質問に", "お答えください"],
    lead: "所要時間は約30秒です",
    /** 質問カードの下の小さなリンク（アンケートを飛ばして予約したい人向け）。 */
    skip: "アンケートに答えずに予約する",
    questions: [
      {
        label: "2027年に目指したい身体",
        question: "2027年は、どんな身体を\n目指したいですか？",
        options: [
          "すっきりとした美しい姿勢",
          "引き締まったボディライン",
          "しなやかに動ける身体",
          "健康的な運動習慣",
        ],
      },
      {
        label: "ピラティスのご経験",
        question: "ピラティスの経験はありますか？",
        options: [
          "初めて",
          "体験したことがある",
          "以前通っていた",
          "現在も通っている",
        ],
      },
      {
        label: "重視したいこと",
        question: "ピラティスに通うなら、\n何を重視したいですか？",
        options: [
          "マンツーマンで丁寧な指導",
          "自分の身体に合ったレッスン",
          "周りを気にせず運動できる環境",
          "無理なく続けられる料金",
        ],
      },
    ] as SurveyQuestion[],
  },

  result: {
    script: "Merry Christmas",
    heading: ["アンケートのご回答", "ありがとうございました！"],
    copy: ["気になることは、体験レッスンで", "インストラクターにご相談ください。"],
    answersHeading: "あなたの回答",
    offerHeading: "キャンペーン概要",
  },

  points: {
    script: "Features",
    heading: "STUDIO IVY 藤沢店の特徴",
    items: [
      {
        num: "01",
        title: "完全個室",
        body: "周りの目を気にせず、自分の身体とレッスンに集中できる空間。",
      },
      {
        num: "02",
        title: "マンツーマン",
        body: "その日の身体の状態や目的に合わせて、一人ひとりに合わせたレッスンを行います。",
      },
      {
        num: "03",
        title: "藤沢駅から徒歩5分",
        body: "駅から歩いて通える立地。予定に組み込みやすく、続けやすい場所です。",
      },
    ],
    studioPhoto: {
      src: `${ASSET}/studio.jpg`,
      alt: "マシンピラティスを備えた明るい完全個室のスタジオ",
      position: "50% 50%",
    },
    guidePhoto: {
      src: `${ASSET}/guide.jpg`,
      alt: "レッスン前のカウンセリングで、インストラクターと笑顔で話す様子",
      position: "50% 40%",
    },
  },

  closing: {
    script: "Christmas",
    heading: ["この冬、まずは初回体験から"],
    body: "レッスンは1回50分。\nお身体の状態を伺いながら進めます。",
  },

  store: {
    kicker: "ACCESS",
    heading: "店舗情報",
    rows: [
      { k: "店舗名", v: "STUDIO IVY 藤沢店" },
      { k: "アクセス", v: "藤沢駅から徒歩5分" },
      {
        k: "住所",
        v: "〒251-0052\n神奈川県藤沢市藤沢991-36\nFJ9フロアビル402号",
      },
      { k: "営業時間", v: "8:00〜21:00" },
      { k: "レッスン", v: "1レッスン50分（パーソナル）" },
    ],
    note: "ビルの4階です。1階でインターホンを押していただき、オートロックを解除いたします。",
    mapEmbedSrc:
      "https://maps.google.com/maps?q=" +
      encodeURIComponent("35.3397871,139.4830024(STUDIO IVY 藤沢店)") +
      "&z=17&output=embed",
    mapHref: "https://maps.app.goo.gl/GER9AewW128xNZvd8",
    mapLinkLabel: "Googleマップで見る",
    exterior: {
      src: `${ASSET}/exterior.jpg`,
      alt: "STUDIO IVY 藤沢店が入るビルの外観",
    },
  },

  cta: {
    label: "無料体験を予約する",
    note: "通常4,500円の体験レッスンが、初回0円",
    /**
     * STUDIO IVY 藤沢店の予約ページ。本番LP（ivy-fujisawa）・公式サイトと同じURL。
     * 差し替えるときはこの1行だけでよい（全CTAがここを見ている）。
     */
    url: "https://mypage.pilates-ivy.jp/reserve/schedule/157/140",
  },

  terms: [
    "※料金はすべて税込です。",
    "※特典（入会金無料・ピラティスソックスプレゼント）は、体験後にご入会された方が対象です。",
    "※本キャンペーンは12月25日までにご予約いただいた方が対象です。ご来店日が12月25日以降の場合も適用されます。",
    "※効果の感じ方には個人差があります。",
  ],

  /** 顧客支給のロゴ（白地JPGを透過PNGに加工）。600×183。 */
  logo: { src: `${ASSET}/logo.png`, alt: "STUDIO IVY PILATES", width: 600, height: 183 },

  footer: { sub: "藤沢店" },
};

export default config;
