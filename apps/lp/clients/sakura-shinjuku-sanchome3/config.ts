import type { ClientStatus } from "@shared/index";
import {
  HACOMONO_OPEN_SLOTS,
  SLOTS_SNAPSHOT_LAST_DATE,
} from "../sakura-shinjuku-sanchome2/config";

/**
 * Pilates SAKURA 新宿三丁目店 — Meta広告用LP（seren-pilates の構成を踏襲した長尺版）。
 *
 * 指示書: 「Claudeへの指示書｜Pilates SAKURA 新宿三丁目店 LP制作」（2026-11-27 受領）
 * 参考LP: https://fitness-lp.commitad.com/seren-pilates
 *
 * seren から踏襲したセクション順（右は seren の対応箇所）:
 *   ヘッダー(①) → オファーバー(②) → FV(④) → FV下の帯(⑤) → お悩み(⑦)
 *   → 選ばれる理由(⑨) → レッスン紹介(⑧ 写真＋文の行組み) → OPEN記念キャンペーン(⑥⑪)
 *   → カウンセリング・姿勢チェック(⑫ 姿勢分析) → 体験の流れ(⑬) → 店舗情報(⑮)
 *   → FAQ(⑯) → クロージング(⑰) → 予約フォーム → 追従CTA(⑱)
 * seren は外部の予約ウィジェットへ飛ばすが、本LPはページ内で日時を選ぶ予約フォームを持つ。
 *
 * 掲載情報の出典（2026-11-27 確認）:
 *   公式店舗ページ https://sakura-pilates.jp/studios/shinjuku-sanchome/
 *   住所・E1出口徒歩3分・営業時間・定休日・完全個室・インストラクター全員女性・
 *   会員の80%がピラティス未経験・体験は手ぶらOK（ウェア/靴下無料貸出）・体験60分・体験の流れ。
 *
 * **公開前に顧客確認が必要な項目は `UNCONFIRMED` にまとめてある（LPには載せていない条件）。**
 */

export interface Photo {
  src: string;
  alt: string;
  /** object-position。既定 "center"。 */
  position?: string;
}

export interface ShinjukuLongConfig {
  slug: string;
  status?: ClientStatus;
  meta: { title: string; description: string; ogpImage?: string };

  brand: { name: string; store: string; tagline: string; access: string };
  offerBar: { badge: string; text: string };

  fv: {
    photo: Photo;
    open: string;
    catchLines: string[];
    sub: string;
  };
  /** 3大特典。FV・キャンペーン・クロージングで共用する。 */
  perks: { label: string; value: string; unit?: string }[];
  /** 特典の注記。条件は未確認のため、確定した事実だけを書く。 */
  perkNote: string;

  band: { lines: string[]; chips: string[] };
  worry: { heading: string; items: string[]; closing: string };
  reasons: {
    kicker: string;
    heading: string;
    items: { num: string; title: string; body: string; photo: Photo }[];
  };
  lessons: {
    kicker: string;
    heading: string;
    lead: string;
    items: { en: string; ja: string; body: string; photo: Photo }[];
  };
  campaign: { eyebrow: string; heading: string };
  check: {
    kicker: string;
    heading: string;
    body: string;
    photos: (Photo & { caption: string })[];
  };
  flow: {
    heading: string;
    steps: { num: string; title: string; body: string; photo: Photo }[];
    note: string;
  };
  store: {
    heading: string;
    name: string;
    rows: { label: string; value: string }[];
    mapQuery: string;
  };
  faq: { heading: string; items: { q: string; a: string }[] };
  closing: { heading: string; push: string; photo: Photo };

  cta: { label: string };
  booking: {
    heading: string;
    lead: string;
    /** 送信後の案内。フォーム送信だけでは hacomono の予約は確定しない。 */
    pendingNote: string;
    disclaimer: string;
    /** 日付 → その日に選べる開始時刻。 */
    slots: Record<string, string[]>;
    lastDate: string;
    /** LPで予約が入った枠を除外するときに参照するLP（同じ店舗の別LPも含める）。 */
    bookedSlugs: string[];
  };
  sticky: { offers: string[] };
}

const IMG = "/clients/sakura-shinjuku-sanchome3";

/**
 * 写真はすべて SAKURA の撮影動画（ドライブ「SAKURA レッスン動画（★レッスン風景より）」）から
 * 切り出した静止画。ファイル名 ← 元動画（秒）:
 *   hero            ← リフォーマー-レッスン動画⑦（17.3s）
 *   reason-1        ← リフォーマー-レッスン動画⑤（24.2s）
 *   reason-2        ← リフォーマー-レッスン動画②（1.5s）
 *   reason-3        ← カウンセリングシーン①（2.2s）
 *   lesson-reformer ← リフォーマー-レッスン動画①（7.8s）
 *   lesson-chair    ← チェア-レッスン動画②（12.9s）
 *   lesson-tower    ← タワー-レッスン動画①（21.5s）
 *   check-stand     ← 立ち姿-姿勢評価シーン④（1.4s）
 *   check-banzai    ← バンザイ-姿勢評価シーン①（2.3s）
 *   flow-1          ← 来店出迎えシーン（3.5s）
 *   flow-2          ← カウンセリングシーン①（20.9s）
 *   flow-3          ← 立ち姿-姿勢評価シーン④（29.6s）
 *   flow-4          ← チェア-レッスン動画①（25.0s）
 *   flow-5          ← バンザイ-姿勢評価シーン①（14.0s）
 *   closing         ← レッスン後楽しそうな様子（9.2s）
 * 撮影場所が新宿三丁目店かどうかは未確認。店舗写真としては使っていない（店舗情報は地図のみ）。
 */
const config: ShinjukuLongConfig = {
  slug: "sakura-shinjuku-sanchome3",
  status: "draft",
  meta: {
    title: "Pilates SAKURA 新宿三丁目店｜女性専用マンツーマンマシンピラティス｜OPEN記念 3大特典",
    description:
      "新宿三丁目駅 徒歩3分、女性専用マンツーマンマシンピラティス「Pilates SAKURA 新宿三丁目店」。OPEN記念で体験レッスン0円・入会金0円・ピラティスソックスプレゼント。",
    // 相対パスだと metadataBase が別ドメインに解決されるため絶対URLで固定する。
    ogpImage: "https://fitness-lp.commitad.com/clients/sakura-shinjuku-sanchome3/ogp.jpg",
  },

  brand: {
    name: "SAKURA",
    store: "新宿三丁目店",
    tagline: "女性専用マンツーマンマシンピラティス",
    access: "新宿三丁目駅 徒歩3分",
  },

  offerBar: { badge: "OPEN記念", text: "体験レッスン0円・入会金0円" },

  fv: {
    photo: {
      src: `${IMG}/hero.jpg`,
      alt: "インストラクターに見守られながらマシンの上で腕を大きく伸ばす女性",
      position: "center 20%",
    },
    open: "2026.11.1 GRAND OPEN",
    catchLines: ["姿勢も、ボディラインも。", "私らしく、キレイに。"],
    sub: "女性専用マンツーマンマシンピラティス",
  },

  perks: [
    { label: "体験レッスン", value: "0", unit: "円" },
    { label: "入会金", value: "0", unit: "円" },
    { label: "ピラティスソックス", value: "プレゼント" },
  ],
  perkNote: "※特典の詳しい適用条件は、体験レッスン時にご案内します。",

  band: {
    lines: ["新宿三丁目駅から徒歩3分。", "仕事帰りや、お買い物のついでにも。"],
    chips: ["マンツーマン", "完全個室", "女性インストラクター", "手ぶらでOK"],
  },

  worry: {
    heading: "こんなお悩み\nありませんか？",
    items: [
      "猫背・反り腰など、姿勢が気になる",
      "お腹・脚・お尻を引き締めたい",
      "肩まわりや身体の硬さが気になる",
      "運動不足を解消したい",
      "自分に合った運動を始めたい",
    ],
    closing: "そのお悩み、マシンピラティスで\n一緒に整えていきませんか。",
  },

  reasons: {
    kicker: "Reason",
    heading: "一人ひとりに合わせた、\nあなただけのピラティス。",
    items: [
      {
        num: "01",
        title: "マンツーマンレッスン",
        body: "担当のインストラクターが、最初から最後までお一人を担当します。身体の状態や目標、その日の体調に合わせてメニューを組み立て、丁寧にサポートします。",
        photo: {
          src: `${IMG}/reason-1.jpg`,
          alt: "マシンに横になった女性の脚を、インストラクターが支えて動きを整えている様子",
        },
      },
      {
        num: "02",
        title: "マシンピラティス",
        body: "専用マシンのスプリングが動きを支えてくれるので、運動に慣れていない方も無理なく身体を動かせます。正しいフォームを身につけながら、理想のボディラインへ。",
        photo: {
          src: `${IMG}/reason-2.jpg`,
          alt: "リフォーマーに仰向けになり、ストラップに足をかけて脚を伸ばす女性とインストラクター",
        },
      },
      {
        num: "03",
        title: "女性専用スタジオ",
        body: "女性専用・完全個室のスタジオで、インストラクターも全員女性です。人目を気にせず、自分の身体とじっくり向き合える落ち着いた環境をご用意しています。",
        photo: {
          src: `${IMG}/reason-3.jpg`,
          alt: "明るいスタジオのテーブルで、インストラクターと笑顔で話す女性",
        },
      },
    ],
  },

  lessons: {
    kicker: "Lesson",
    heading: "あなたの身体に合わせた\nレッスンを。",
    lead: "リフォーマー、チェア、タワー。目的や身体の状態に合わせてマシンを選び、マンツーマンで進めます。",
    items: [
      {
        en: "Reformer",
        ja: "リフォーマー",
        body: "スライドする台とスプリングの負荷で、寝た姿勢・座った姿勢から全身を動かします。",
        photo: {
          src: `${IMG}/lesson-reformer.jpg`,
          alt: "リフォーマーの上で片膝をつき、バーを握って身体を起こす女性",
        },
      },
      {
        en: "Chair",
        ja: "チェア",
        body: "コンパクトな台とペダルを使い、座る・立つ姿勢でバランスを整えます。",
        photo: {
          src: `${IMG}/lesson-chair.jpg`,
          alt: "チェアに座って片腕を高く伸ばす女性と、横で支えるインストラクター",
        },
      },
      {
        en: "Tower",
        ja: "タワー",
        body: "壁面のバーとスプリングを使い、伸ばす動きもしっかりサポートします。",
        photo: {
          src: `${IMG}/lesson-tower.jpg`,
          alt: "タワーのバーに足をかけて脚を伸ばす女性と、そばで補助するインストラクター",
        },
      },
    ],
  },

  campaign: { eyebrow: "SAKURA新宿三丁目店 OPEN記念", heading: "今なら豪華3大特典！" },

  check: {
    kicker: "Counseling",
    heading: "まずは、今の身体を\n知ることから。",
    body: "体験レッスンでは、最初にお悩みやご希望を伺い、立ち姿や腕の上げ方などから今の身体の状態を一緒に確認します。そのうえで、あなたに合ったメニューをご提案します。",
    photos: [
      {
        src: `${IMG}/check-stand.jpg`,
        alt: "立った姿勢の女性の肩に、インストラクターが手を添えて姿勢を確認している様子",
        caption: "立ち姿のチェック",
      },
      {
        src: `${IMG}/check-banzai.jpg`,
        alt: "両腕を上げた女性の背中に、インストラクターが手を添えている様子",
        caption: "腕の上がり方のチェック",
      },
    ],
  },

  flow: {
    heading: "初めてでも安心！\n体験レッスンの流れ",
    steps: [
      {
        num: "01",
        title: "ご来店",
        body: "予約時間ちょうどにお越しください。ウェアと靴下は体験時無料でお貸しするので、手ぶらで大丈夫です。",
        photo: { src: `${IMG}/flow-1.jpg`, alt: "スタジオの入口で笑顔で出迎えるインストラクター" },
      },
      {
        num: "02",
        title: "カウンセリング",
        body: "お悩みや、なりたい身体のイメージをゆっくり伺います。",
        photo: { src: `${IMG}/flow-2.jpg`, alt: "テーブルをはさんでインストラクターと話す女性" },
      },
      {
        num: "03",
        title: "姿勢・身体の状態を確認",
        body: "立ち姿や動きから、今の身体の状態を一緒に確認します。",
        photo: { src: `${IMG}/flow-3.jpg`, alt: "立った女性の腰まわりを、膝をついたインストラクターが確認している様子" },
      },
      {
        num: "04",
        title: "マシンピラティス体験",
        body: "インストラクターがマンツーマンで、一つひとつの動きをサポートします。",
        photo: { src: `${IMG}/flow-4.jpg`, alt: "チェアに座って両腕を前に伸ばす女性と、後ろで支えるインストラクター" },
      },
      {
        num: "05",
        title: "フィードバック",
        body: "身体の状態やこれからの進め方をお伝えし、プランをご案内します。",
        photo: { src: `${IMG}/flow-5.jpg`, alt: "並んで立ち、インストラクターの説明を聞く女性" },
      },
    ],
    note: "所要時間は、お着替えやプランのご説明を含めて60分です。",
  },

  store: {
    heading: "店舗のご案内",
    name: "Pilates SAKURA 新宿三丁目店",
    rows: [
      { label: "住所", value: "〒160-0022\n東京都新宿区新宿5丁目18-11\n谷川ビル 3階" },
      { label: "アクセス", value: "東京メトロ「新宿三丁目駅」\nE1出口より徒歩3分" },
      { label: "営業時間", value: "8:00〜21:30" },
      { label: "定休日", value: "年末年始（12/29〜1/3）" },
    ],
    // ビル名を付けると Google 側で特定できずピンが立たない（sakura-shinjuku-sanchome2 で確認済み）。
    mapQuery: "東京都新宿区新宿5丁目18-11",
  },

  faq: {
    heading: "よくあるご質問",
    items: [
      {
        q: "ピラティス初心者でも大丈夫ですか？",
        a: "はい、大丈夫です。SAKURAの会員様の80%は、ピラティス未経験から始めた方です。マンツーマンでペースに合わせて進めますので、安心してお越しください。",
      },
      {
        q: "運動が苦手でも参加できますか？",
        a: "はい。インストラクターが身体の状態や体調を確認しながらメニューを組み立てます。マシンが動きを支えてくれるので、無理なく始めていただけます。",
      },
      {
        q: "体験時に必要な持ち物はありますか？",
        a: "体験レッスンではウェアと靴下を無料でお貸ししますので、手ぶらでお越しいただけます（入会後のレンタルは有料です）。ご入会を希望される場合は、クレジットカードをお持ちください。",
      },
      {
        q: "体験レッスンの所要時間はどのくらいですか？",
        a: "お着替えやプランのご説明を含めて60分です。",
      },
    ],
  },

  closing: {
    heading: "今なら\nOPEN記念の\n3大特典！",
    push: "まずはお気軽に、体験から。",
    photo: { src: `${IMG}/closing.jpg`, alt: "スタジオで笑顔で手を振る2人の女性" },
  },

  cta: { label: "無料体験を予約する" },

  booking: {
    heading: "無料体験のご予約",
    lead: "ご希望の日時を選んで、お客様情報をご入力ください。",
    pendingNote:
      "送信後、店舗で空き状況を確認し、担当より予約確定のご連絡をいたします。ご連絡をもって予約確定となります。",
    disclaimer: "ご入力いただいた情報は、体験予約のご連絡にのみ使用します。",
    // 新宿三丁目店の hacomono 空き枠の写しは sakura-shinjuku-sanchome2/config.ts に1つだけ持つ
    // （同じ店舗なので、そこを更新すれば両LPに反映される）。
    slots: HACOMONO_OPEN_SLOTS,
    lastDate: SLOTS_SNAPSHOT_LAST_DATE,
    bookedSlugs: ["sakura-shinjuku-sanchome3", "sakura-shinjuku-sanchome2"],
  },

  sticky: { offers: ["体験 0円", "入会金 0円", "ソックス進呈"] },
};

/**
 * 公開前に顧客へ確認する項目（LPには載せていない／仮の表現にしている）。
 * 確認が取れたら該当箇所に反映し、ここから消す。
 */
export const UNCONFIRMED = [
  "OPEN記念特典の終了日・先着人数（既存LP sakura-shinjuku-sanchome2 は『先着10名』表記。外部サイトに『11月末まで』の記載あり）",
  "入会金0円の適用条件（SAKURA他店の告知は『体験当日のご入会で』。本店舗の条件は未確認）",
  "通常価格の併記可否（公式: 体験5,500円・入会金33,000円）",
  "ピラティスソックスの対象者（体験者全員か、入会者のみか）",
  "体験後の勧誘方針（FAQ『体験後は必ず入会？』は回答根拠が無いため未掲載）",
  "撮影動画の撮影店舗（新宿三丁目店の写真か。店舗写真は未掲載）",
];

export default config;
